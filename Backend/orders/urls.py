from rest_framework.routers import DefaultRouter
from .views import (
    OrderViewSet,
    OrderItemViewSet,
    ReturnRequestViewSet,
)

router = DefaultRouter()

router.register('orders', OrderViewSet, basename='order')
router.register('order-items', OrderItemViewSet, basename='order-item')
router.register(
    'return-requests',
    ReturnRequestViewSet,
    basename='return-request'
)

urlpatterns = router.urls