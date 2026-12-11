from django.urls import path
from rest_framework.routers import SimpleRouter

from . import views

router = SimpleRouter()
router.register("games", views.GameViewSet, basename="game")
router.register("scores", views.ScoreViewSet, basename="score")
router.register("reviews", views.ReviewViewSet, basename="review")

urlpatterns = [
    path("auth/register/", views.RegisterView.as_view()),
    path("auth/login/", views.LoginView.as_view()),
    path("auth/logout/", views.LogoutView.as_view()),
    path("auth/me/", views.MeView.as_view()),
] + router.urls
