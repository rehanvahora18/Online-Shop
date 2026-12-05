
from rest_framework import viewsets
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser

from .models import Review
from .serializers import ReviewSerializer
from .permissions import IsReviewOwnerOrReadOnly


class ReviewViewSet(viewsets.ModelViewSet):
    serializer_class = ReviewSerializer

    parser_classes = [
        MultiPartParser,
        FormParser,
        JSONParser
    ]

    def get_queryset(self):
        queryset = Review.objects.select_related(
            "user", "product"
        ).prefetch_related("photos").order_by("-created_at")

        product_id = self.request.query_params.get("product")

        if product_id:
            queryset = queryset.filter(product_id=product_id)

        return queryset

    def get_permissions(self):
        if self.action in ["list", "retrieve"]:
            return [AllowAny()]

        return [
            IsAuthenticated(),
            IsReviewOwnerOrReadOnly()
        ]

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)
