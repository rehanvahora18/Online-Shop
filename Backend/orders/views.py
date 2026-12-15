import logging
from decimal import Decimal

from django.db import transaction
from django.utils import timezone
from rest_framework import viewsets, status
from rest_framework.permissions import IsAuthenticated, IsAdminUser
from rest_framework.response import Response
from rest_framework.exceptions import ValidationError
from rest_framework.decorators import action

from .models import Order, OrderItem, ReturnRequest
from .serializers import (
    OrderSerializer,
    OrderItemSerializer,
    ReturnRequestSerializer,
)
from cart.models import Cart
from coupons.models import Coupon
from products.models import Product
from .email_utils import send_order_confirmation_email

logger = logging.getLogger(__name__)

def send_order_confirmation_email_background(order_id, request):
    close_old_connections()

    try:
        send_order_confirmation_email(order_id, request)
    except Exception:
        logger.exception("Order confirmation email failed.")
    finally:
        close_old_connections()

import logging
import threading
from decimal import Decimal

from django.db import transaction, close_old_connections

def restore_order_stock(order):
    """
    Restore stock for every item in an order.
    Call this only when an order is cancelled for the first time.
    """
    items = OrderItem.objects.filter(order=order).exclude(
        product__isnull=True
    )

    for item in items:
        product = Product.objects.select_for_update().get(
            pk=item.product_id
        )

        product.stock += item.quantity
        product.save(update_fields=["stock"])


class OrderViewSet(viewsets.ModelViewSet):
    serializer_class = OrderSerializer

    def get_permissions(self):
        if self.action in ["update", "partial_update", "destroy"]:
            permission_classes = [IsAdminUser]
        else:
            permission_classes = [IsAuthenticated]

        return [permission() for permission in permission_classes]

    def get_queryset(self):
        if self.request.user.is_staff:
            return Order.objects.all().prefetch_related(
                "items",
                "return_request"
            )

        return Order.objects.filter(
            user=self.request.user
        ).prefetch_related(
            "items",
            "return_request"
        )

    def perform_update(self, serializer):
        with transaction.atomic():
            order = Order.objects.select_for_update().get(
                pk=serializer.instance.pk
            )

            new_status = serializer.validated_data.get(
                "status",
                order.status
            )

            if order.status == "Cancelled" and new_status != "Cancelled":
                raise ValidationError(
                    "A cancelled order cannot be reactivated."
                )

            if (
                new_status == "Cancelled"
                and order.status != "Cancelled"
            ):
                if order.status not in ["Pending", "Processing"]:
                    raise ValidationError(
                        "Only Pending or Processing orders can be cancelled."
                    )

                restore_order_stock(order)

            serializer.save()

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        coupon_code = request.data.get(
            "coupon_code", ""
        ).strip().upper()

        with transaction.atomic():

            try:
                cart = Cart.objects.get(user=request.user)
            except Cart.DoesNotExist:
                raise ValidationError("Your cart is empty.")

            cart_items = list(
                cart.items.select_related("product").all()
            )

            if not cart_items:
                raise ValidationError("Your cart is empty.")

            subtotal = Decimal("0.00")

            for item in cart_items:
                product = item.product

                if not product.is_active:
                    raise ValidationError(
                        f"{product.name} is not available."
                    )

                if item.quantity > product.stock:
                    raise ValidationError(
                        f"Not enough stock for {product.name}."
                    )

                subtotal += product.price * item.quantity

            subtotal = subtotal.quantize(Decimal("0.01"))

            discount = Decimal("0.00")
            coupon = None

            if coupon_code:
                try:
                    coupon = Coupon.objects.select_for_update().get(
                        code=coupon_code
                    )
                except Coupon.DoesNotExist:
                    raise ValidationError("Invalid coupon code.")

                now = timezone.now()

                if not coupon.is_active:
                    raise ValidationError("This coupon is inactive.")

                if now < coupon.valid_from or now > coupon.valid_until:
                    raise ValidationError(
                        "This coupon is expired or not active yet."
                    )

                if (
                    coupon.usage_limit is not None
                    and coupon.used_count >= coupon.usage_limit
                ):
                    raise ValidationError(
                        "This coupon usage limit has been reached."
                    )

                if subtotal < coupon.min_order_amount:
                    raise ValidationError(
                        f"Minimum order amount is ₹{coupon.min_order_amount}."
                    )

                if coupon.discount_type == "percentage":
                    discount = (
                        subtotal * coupon.discount_value / Decimal("100")
                    )

                    if coupon.max_discount is not None:
                        discount = min(discount, coupon.max_discount)

                else:
                    discount = coupon.discount_value

                discount = min(discount, subtotal).quantize(
                    Decimal("0.01")
                )

            total_amount = (subtotal - discount).quantize(
                Decimal("0.01")
            )

            order = serializer.save(
                user=request.user,
                subtotal_amount=subtotal,
                discount_amount=discount,
                total_amount=total_amount,
                coupon=coupon,
                coupon_code=coupon.code if coupon else ""
            )

            for item in cart_items:
                product = item.product

                OrderItem.objects.create(
                    order=order,
                    product=product,
                    product_name=product.name,
                    price=product.price,
                    quantity=item.quantity
                )

                product.stock -= item.quantity
                product.save(update_fields=["stock"])

            if coupon:
                coupon.used_count += 1
                coupon.save(update_fields=["used_count"])

            cart.items.all().delete()
            
            
            
            transaction.on_commit(
              lambda order_id=order.pk, req=request: threading.Thread(
              target=send_order_confirmation_email_background,
              args=(order_id, req),
               daemon=True
               ).start()
             )
            
            
            
            

        return Response(
            self.get_serializer(order).data,
            status=status.HTTP_201_CREATED
        )

    @action(detail=True, methods=["post"])
    def cancel(self, request, pk=None):
        if request.user.is_staff:
            return Response(
                {"detail": "Customers only can use this cancellation action."},
                status=status.HTTP_403_FORBIDDEN
            )

        with transaction.atomic():
            order = Order.objects.select_for_update().filter(
                user=request.user
            ).get(pk=self.get_object().pk)

            if order.status not in ["Pending", "Processing"]:
                return Response(
                    {
                        "detail": (
                            "Only Pending or Processing orders "
                            "can be cancelled."
                        )
                    },
                    status=status.HTTP_400_BAD_REQUEST
                )

            restore_order_stock(order)

            order.status = "Cancelled"
            order.save(update_fields=["status"])

        return Response({
            "message": "Your order has been cancelled successfully.",
            "order": self.get_serializer(order).data,
        })

    @action(detail=True, methods=["post"], url_path="request-return")
    def request_return(self, request, pk=None):
        if request.user.is_staff:
            return Response(
                {"detail": "Customers only can request a return."},
                status=status.HTTP_403_FORBIDDEN
            )

        reason = request.data.get("reason", "").strip()

        if not reason:
            raise ValidationError({
                "reason": "Please provide a return reason."
            })

        with transaction.atomic():
            order = Order.objects.select_for_update().filter(
                user=request.user
            ).get(pk=self.get_object().pk)

            if order.status != "Delivered":
                return Response(
                    {
                        "detail": (
                            "You can request a return only "
                            "for delivered orders."
                        )
                    },
                    status=status.HTTP_400_BAD_REQUEST
                )

            if ReturnRequest.objects.filter(order=order).exists():
                return Response(
                    {
                        "detail": (
                            "A return request already exists "
                            "for this order."
                        )
                    },
                    status=status.HTTP_400_BAD_REQUEST
                )

            return_request = ReturnRequest.objects.create(
                order=order,
                reason=reason
            )

        return Response(
            {
                "message": "Your return request has been submitted.",
                "return_request": ReturnRequestSerializer(
                    return_request
                ).data,
            },
            status=status.HTTP_201_CREATED
        )


class OrderItemViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = OrderItemSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        if self.request.user.is_staff:
            return OrderItem.objects.all()

        return OrderItem.objects.filter(
            order__user=self.request.user
        )


class ReturnRequestViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = ReturnRequestSerializer
    permission_classes = [IsAdminUser]

    queryset = ReturnRequest.objects.select_related(
        "order",
        "order__user"
    ).all()

    @action(detail=True, methods=["post"])
    def approve(self, request, pk=None):
        with transaction.atomic():
            return_request = ReturnRequest.objects.select_for_update().get(
                pk=self.get_object().pk
            )

            if return_request.status != "Pending":
                return Response(
                    {"detail": "This return request has already been reviewed."},
                    status=status.HTTP_400_BAD_REQUEST
                )

            return_request.status = "Approved"
            return_request.admin_note = request.data.get(
                "admin_note", ""
            ).strip()
            return_request.reviewed_at = timezone.now()

            return_request.save(
                update_fields=[
                    "status",
                    "admin_note",
                    "reviewed_at",
                ]
            )

        return Response(ReturnRequestSerializer(return_request).data)

    @action(detail=True, methods=["post"])
    def reject(self, request, pk=None):
        with transaction.atomic():
            return_request = ReturnRequest.objects.select_for_update().get(
                pk=self.get_object().pk
            )

            if return_request.status != "Pending":
                return Response(
                    {"detail": "This return request has already been reviewed."},
                    status=status.HTTP_400_BAD_REQUEST
                )

            return_request.status = "Rejected"
            return_request.admin_note = request.data.get(
                "admin_note", ""
            ).strip()
            return_request.reviewed_at = timezone.now()

            return_request.save(
                update_fields=[
                    "status",
                    "admin_note",
                    "reviewed_at",
                ]
            )

        return Response(ReturnRequestSerializer(return_request).data)