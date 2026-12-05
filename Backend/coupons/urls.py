
from django.urls import path
from rest_framework.routers import DefaultRouter

from .views import CouponViewSet, CouponValidateView

router = DefaultRouter()
router.register("coupons", CouponViewSet, basename="coupons")

urlpatterns = [
    path("coupons/validate/", CouponValidateView.as_view(), name="coupon-validate"),
] + router.urls
