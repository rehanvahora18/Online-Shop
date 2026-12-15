
import logging

from django.template.loader import render_to_string
from django.utils.html import strip_tags

from accounts.resend_email import send_resend_email
from .models import Order


logger = logging.getLogger(__name__)


def get_product_image_url(product, request=None):
    if not product:
        return ""

    for field_name in ["uploaded_image", "image"]:
        image = getattr(product, field_name, None)

        if image:
            try:
                image_url = image.url
            except (ValueError, AttributeError):
                image_url = str(image)

            if image_url:
                if image_url.startswith("/") and request:
                    return request.build_absolute_uri(image_url)

                return image_url

    return ""


def send_order_confirmation_email(order_id, request=None):
    try:
        order = Order.objects.prefetch_related(
            "items",
            "items__product"
        ).get(pk=order_id)

        email_items = []

        for item in order.items.all():
            image_url = get_product_image_url(
                item.product,
                request
            )

            email_items.append({
                "name": item.product_name,
                "price": item.price,
                "quantity": item.quantity,
                "total": item.price * item.quantity,
                "image_url": image_url,
            })

        context = {
            "order": order,
            "items": email_items,
        }

        html_content = render_to_string(
            "orders/order_confirmation_email.html",
            context
        )

        text_content = strip_tags(html_content)

        subject = f"Order Confirmed! #{order.id} | ShopEase"

        send_resend_email(
            subject=subject,
            to=[order.email],
            html_content=html_content,
            text_content=text_content,
        )

        logger.info(
            "Order confirmation email sent for Order #%s",
            order.id
        )

        return True

    except Exception:
        logger.exception(
            "Failed to send confirmation email for Order #%s",
            order_id
        )

        return False
