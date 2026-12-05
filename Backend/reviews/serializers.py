
from rest_framework import serializers
from .models import Review, ReviewPhoto
from products.models import Product
from orders.models import OrderItem


class ReviewPhotoSerializer(serializers.ModelSerializer):
    class Meta:
        model = ReviewPhoto
        fields = ["id", "image", "created_at"]


class ReviewSerializer(serializers.ModelSerializer):
    product_id = serializers.PrimaryKeyRelatedField(
        queryset=Product.objects.filter(is_active=True),
        source="product",
        write_only=True,
        required=False
    )

    product_name = serializers.CharField(
        source="product.name",
        read_only=True
    )

    username = serializers.CharField(
        source="user.username",
        read_only=True
    )

    user_id = serializers.IntegerField(
        source="user.id",
        read_only=True
    )

    is_owner = serializers.SerializerMethodField()

    photos = ReviewPhotoSerializer(many=True, read_only=True)

    uploaded_images = serializers.ListField(
        child=serializers.ImageField(),
        write_only=True,
        required=False
    )

    class Meta:
        model = Review
        fields = [
            "id",
            "product_id",
            "product_name",
            "username",
            "user_id",
            "is_owner",
            "rating",
            "comment",
            "photos",
            "uploaded_images",
            "created_at",
            "updated_at",
        ]
        read_only_fields = [
            "id",
            "user_id",
            "is_owner",
            "created_at",
            "updated_at",
        ]

    def get_is_owner(self, obj):
        request = self.context.get("request")

        if request and request.user.is_authenticated:
            return obj.user_id == request.user.id

        return False

    def validate(self, attrs):
        request = self.context["request"]

        product = attrs.get(
            "product",
            self.instance.product if self.instance else None
        )

        images = attrs.get("uploaded_images", [])

        if len(images) > 5:
            raise serializers.ValidationError(
                {"uploaded_images": "Maximum 5 photos are allowed."}
            )

        if self.instance:
            if product != self.instance.product:
                raise serializers.ValidationError(
                    "You cannot change the reviewed product."
                )

            if self.instance.photos.count() + len(images) > 5:
                raise serializers.ValidationError(
                    {"uploaded_images": "Maximum 5 photos are allowed in total."}
                )

        else:
            if not product:
                raise serializers.ValidationError(
                    {"product_id": "Product is required."}
                )

            purchased = OrderItem.objects.filter(
                order__user=request.user,
                order__status="Delivered",
                product=product
            ).exists()

            if not purchased:
                raise serializers.ValidationError(
                    "You can review only products from delivered orders."
                )

            if Review.objects.filter(
                user=request.user,
                product=product
            ).exists():
                raise serializers.ValidationError(
                    "You have already reviewed this product."
                )

        return attrs

    def create(self, validated_data):
        images = validated_data.pop("uploaded_images", [])

        review = Review.objects.create(**validated_data)

        for image in images:
            ReviewPhoto.objects.create(
                review=review,
                image=image
            )

        return review

    def update(self, instance, validated_data):
        images = validated_data.pop("uploaded_images", [])

        instance.rating = validated_data.get(
            "rating", instance.rating
        )

        instance.comment = validated_data.get(
            "comment", instance.comment
        )

        instance.save()

        for image in images:
            ReviewPhoto.objects.create(
                review=instance,
                image=image
            )

        return instance
