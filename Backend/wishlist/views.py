
from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated
from .models import WishlistItem
from .serializers import WishlistSerializer


class WishlistViewSet(viewsets.ModelViewSet):
    serializer_class = WishlistSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return WishlistItem.objects.filter(
            user=self.request.user
        ).select_related("product", "product__category")

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)
