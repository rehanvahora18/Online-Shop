from .resend_email import send_resend_email
from rest_framework.permissions import IsAuthenticated, AllowAny, IsAdminUser
from rest_framework import generics, status
from rest_framework.views import APIView
from rest_framework.authtoken.models import Token
from rest_framework.response import Response
from django.contrib.auth.models import User

from .serializers import RegisterSerializer, LoginSerializer

import hashlib
import secrets
import hmac

from django.core.cache import cache
from django.core.mail import send_mail
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError
import logging

logger = logging.getLogger(__name__)
class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    serializer_class = RegisterSerializer
    permission_classes = [AllowAny]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()

        token, created = Token.objects.get_or_create(user=user)

        return Response({
            "message": "Registration successful",
            "user_id": user.id,
            "username": user.username,
            "email": user.email,
            "is_staff": user.is_staff,
            "token": token.key
        }, status=status.HTTP_201_CREATED)


class LoginView(generics.GenericAPIView):
    serializer_class = LoginSerializer
    permission_classes = [AllowAny]

    def post(self, request):
        email = request.data.get("email", "").strip()

        users = User.objects.filter(email__iexact=email)

        if not email or users.count() != 1:
            return Response(
                {"detail": "Invalid email or password"},
                status=status.HTTP_400_BAD_REQUEST
            )

        data = request.data.copy()
        data["username"] = users.first().username

        serializer = self.get_serializer(data=data)
        serializer.is_valid(raise_exception=True)

        user = serializer.validated_data["user"]
        token, created = Token.objects.get_or_create(user=user)

        return Response({
            "message": "Login successful",
            "user_id": user.id,
            "username": user.username,
            "email": user.email,
            "is_staff": user.is_staff,
            "token": token.key
        }, status=status.HTTP_200_OK)


class LogoutView(generics.GenericAPIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        request.user.auth_token.delete()

        return Response({
            "message": "Logout successful"
        }, status=status.HTTP_200_OK)


class ProfileView(generics.RetrieveAPIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response({
            "user_id": request.user.id,
            "username": request.user.username,
            "email": request.user.email,
            "is_staff": request.user.is_staff
        })


# Admin: View all registered customers
class CustomerListView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        customers = User.objects.filter(
            is_staff=False
        ).order_by("-date_joined")

        customer_data = []

        for customer in customers:
            customer_data.append({
                "id": customer.id,
                "username": customer.username,
                "email": customer.email,
                "date_joined": customer.date_joined,
                "is_active": customer.is_active,
            })

        return Response(customer_data)




# -----------------------------------------
# FORGOT PASSWORD - EMAIL OTP
# -----------------------------------------

def get_otp_cache_keys(email):
    email_hash = hashlib.sha256(
        email.lower().encode()
    ).hexdigest()

    return {
        "otp": f"password_reset_otp_{email_hash}",
        "attempts": f"password_reset_attempts_{email_hash}",
        "verified": f"password_reset_verified_{email_hash}",
        "cooldown": f"password_reset_cooldown_{email_hash}",
    }



class ForgotPasswordView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        email = request.data.get("email", "").strip().lower()

        if not email:
            return Response(
                {"detail": "Email is required."},
                status=status.HTTP_400_BAD_REQUEST
            )

        keys = get_otp_cache_keys(email)

        if not cache.add(keys["cooldown"], True, 60):
            return Response({
                "message": "If this email is registered, an OTP will be sent. Please wait before requesting another OTP."
            }, status=status.HTTP_200_OK)

        users = User.objects.filter(email__iexact=email)

        if users.count() != 1:
            return Response({
                "message": "If this email is registered, an OTP will be sent."
            }, status=status.HTTP_200_OK)

        otp = str(secrets.randbelow(900000) + 100000)
        otp_hash = hashlib.sha256(otp.encode()).hexdigest()

        cache.set(keys["otp"], otp_hash, 300)
        cache.set(keys["attempts"], 0, 300)
        cache.delete(keys["verified"])

        try:
            send_resend_email(
                subject="ShopEase - Password Reset OTP",
                to=[email],
                text_content=(
                    f"Your ShopEase password reset OTP is: {otp}\n\n"
                    "This OTP is valid for 5 minutes.\n"
                    "Do not share this OTP with anyone."
                ),
                html_content=f"""
                    <h2>ShopEase Password Reset</h2>
                    <p>Your password reset OTP is:</p>
                    <h1>{otp}</h1>
                    <p>This OTP is valid for 5 minutes.</p>
                    <p>Do not share this OTP with anyone.</p>
                """,
            )

        except Exception:
            logger.exception("Failed to send password reset OTP")

            cache.delete(keys["otp"])
            cache.delete(keys["attempts"])
            cache.delete(keys["cooldown"])

            return Response(
                {"detail": "Unable to send OTP. Please try again later."},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

        return Response({
            "message": "If this email is registered, an OTP will be sent."
        }, status=status.HTTP_200_OK)



class VerifyResetOTPView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        email = request.data.get("email", "").strip().lower()
        otp = request.data.get("otp", "").strip()

        if not email or not otp:
            return Response({
                "detail": "Email and OTP are required."
            }, status=status.HTTP_400_BAD_REQUEST)

        keys = get_otp_cache_keys(email)
        saved_otp = cache.get(keys["otp"])

        if not saved_otp:
            return Response({
                "detail": "OTP is invalid or expired."
            }, status=status.HTTP_400_BAD_REQUEST)

        attempts = cache.get(keys["attempts"], 0)

        if attempts >= 5:
            cache.delete(keys["otp"])
            return Response({
                "detail": "Too many incorrect attempts. Please request a new OTP."
            }, status=status.HTTP_400_BAD_REQUEST)

        entered_hash = hashlib.sha256(otp.encode()).hexdigest()

        if not hmac.compare_digest(saved_otp, entered_hash):
            attempts = cache.incr(keys["attempts"])

            if attempts >= 5:
                cache.delete(keys["otp"])

            return Response({
                "detail": "Incorrect OTP."
            }, status=status.HTTP_400_BAD_REQUEST)

        cache.delete(keys["otp"])
        cache.delete(keys["attempts"])
        cache.set(keys["verified"], True, 300)

        return Response({
            "message": "OTP verified successfully."
        }, status=status.HTTP_200_OK)


class ResetPasswordView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        email = request.data.get("email", "").strip().lower()
        new_password = request.data.get("new_password", "")
        confirm_password = request.data.get("confirm_password", "")

        if not email or not new_password or not confirm_password:
            return Response({
                "detail": "All fields are required."
            }, status=status.HTTP_400_BAD_REQUEST)

        keys = get_otp_cache_keys(email)

        if not cache.get(keys["verified"]):
            return Response({
                "detail": "Please verify your OTP first."
            }, status=status.HTTP_400_BAD_REQUEST)

        if new_password != confirm_password:
            return Response({
                "detail": "Passwords do not match."
            }, status=status.HTTP_400_BAD_REQUEST)

        user = User.objects.filter(email__iexact=email).first()

        if not user:
            cache.delete(keys["verified"])
            return Response({
                "detail": "Unable to reset password."
            }, status=status.HTTP_400_BAD_REQUEST)

        try:
            validate_password(new_password, user)
        except ValidationError as error:
            return Response({
                "detail": error.messages
            }, status=status.HTTP_400_BAD_REQUEST)

        user.set_password(new_password)
        user.save()

        Token.objects.filter(user=user).delete()

        cache.delete(keys["verified"])
        cache.delete(keys["cooldown"])

        return Response({
            "message": "Password reset successful. Please login with your new password."
        }, status=status.HTTP_200_OK)
