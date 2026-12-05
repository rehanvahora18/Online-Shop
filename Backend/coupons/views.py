
from decimal import Decimal

from django.utils import timezone
from rest_framework import viewsets
from rest_framework.permissions import IsAdminUser, IsAuthenticated
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status

from .models import Coupon
from .serializers import CouponSerializer
from cart.models import Cart


class CouponViewSet(viewsets.ModelViewSet):
    queryset = Coupon.objects.all().order_by("-created_at")
    serializer_class = CouponSerializer
    permission_classes = [IsAdminUser]


class CouponValidateView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        code = request.data.get("code", "").strip().upper()

        if not code:
            return Response(
                {"detail": "Please enter a coupon code."},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            coupon = Coupon.objects.get(code=code)
        except Coupon.DoesNotExist:
            return Response(
                {"detail": "Invalid coupon code."},
                status=status.HTTP_400_BAD_REQUEST
            )

        now = timezone.now()

        if not coupon.is_active:
            return Response({"detail": "This coupon is inactive."}, status=400)

        if now < coupon.valid_from or now > coupon.valid_until:
            return Response({"detail": "This coupon has expired or is not active yet."}, status=400)

        if coupon.usage_limit is not None and coupon.used_count >= coupon.usage_limit:
            return Response({"detail": "This coupon usage limit has been reached."}, status=400)

        try:
            cart = Cart.objects.get(user=request.user)
        except Cart.DoesNotExist:
            return Response({"detail": "Your cart is empty."}, status=400)

        items = cart.items.select_related("product").all()

        if not items:
            return Response({"detail": "Your cart is empty."}, status=400)

        subtotal = Decimal("0.00")

        for item in items:
            if not item.product.is_active:
                return Response(
                    {"detail": f"{item.product.name} is unavailable."},
                    status=400
                )

            subtotal += item.product.price * item.quantity

        if subtotal < coupon.min_order_amount:
            return Response(
                {"detail": f"Minimum order amount is ₹{coupon.min_order_amount}."},
                status=400
            )

        if coupon.discount_type == "percentage":
            discount = subtotal * coupon.discount_value / Decimal("100")

            if coupon.max_discount is not None:
                discount = min(discount, coupon.max_discount)
        else:
            discount = coupon.discount_value

        discount = min(discount, subtotal).quantize(Decimal("0.01"))
        total = subtotal - discount

        return Response({
            "message": "Coupon applied successfully.",
            "code": coupon.code,
            "subtotal": str(subtotal),
            "discount": str(discount),
            "total": str(total)
        })
