from rest_framework import serializers
from .models import Order, OrderItem, ReturnRequest


class OrderItemSerializer(serializers.ModelSerializer):
    product_image = serializers.SerializerMethodField()

    class Meta:
        model = OrderItem
        fields = [
            "id",
            "order",
            "product",
            "product_name",
            "price",
            "quantity",
            "product_image",
        ]
        read_only_fields = [
            "order",
            "product_name",
            "price",
        ]

    def get_product_image(self, obj):
        if obj.product:
            return obj.product.image or ""
        return ""


class ReturnRequestSerializer(serializers.ModelSerializer):
    class Meta:
        model = ReturnRequest
        fields = "__all__"
        read_only_fields = [
            "order",
            "status",
            "admin_note",
            "created_at",
            "reviewed_at",
        ]


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    return_request = serializers.SerializerMethodField()

    class Meta:
        model = Order
        fields = [
            "id",
            "user",
            "full_name",
            "email",
            "phone",
            "address",
            "city",
            "pincode",
            "subtotal_amount",
            "discount_amount",
            "total_amount",
            "coupon",
            "coupon_code",
            "status",
            "created_at",
            "items",
            "return_request",
        ]

        read_only_fields = [
            "user",
            "subtotal_amount",
            "discount_amount",
            "total_amount",
            "coupon",
            "coupon_code",
            "created_at",
        ]

    def get_return_request(self, obj):
        try:
            return ReturnRequestSerializer(obj.return_request).data
        except ReturnRequest.DoesNotExist:
            return None