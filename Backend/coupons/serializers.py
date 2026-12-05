
from rest_framework import serializers
from .models import Coupon


class CouponSerializer(serializers.ModelSerializer):

    class Meta:
        model = Coupon
        fields = "__all__"
        read_only_fields = [
            "used_count",
            "created_at"
        ]

    def validate(self, data):
        discount_type = data.get(
            "discount_type",
            getattr(self.instance, "discount_type", None)
        )

        discount_value = data.get(
            "discount_value",
            getattr(self.instance, "discount_value", 0)
        )

        valid_from = data.get(
            "valid_from",
            getattr(self.instance, "valid_from", None)
        )

        valid_until = data.get(
            "valid_until",
            getattr(self.instance, "valid_until", None)
        )

        if discount_value <= 0:
            raise serializers.ValidationError(
                "Discount value must be greater than zero."
            )

        if discount_type == "percentage" and discount_value > 100:
            raise serializers.ValidationError(
                "Percentage discount cannot exceed 100%."
            )

        if valid_from and valid_until and valid_until <= valid_from:
            raise serializers.ValidationError(
                "Expiry date must be after the start date."
            )

        return data
