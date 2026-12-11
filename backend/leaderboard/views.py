from django.db.models import Avg, Count, FloatField, Max
from django.db.models.functions import Coalesce
from rest_framework import mixins, status, viewsets
from rest_framework.authtoken.models import Token
from rest_framework.exceptions import ValidationError
from rest_framework.filters import OrderingFilter, SearchFilter
from rest_framework.permissions import AllowAny, IsAuthenticated, IsAuthenticatedOrReadOnly
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Game, Review, Score
from .permissions import IsOwnerOrReadOnly
from .serializers import (
    GameSerializer,
    LoginSerializer,
    RegisterSerializer,
    ReviewSerializer,
    ScoreSerializer,
    UserSerializer,
)


def get_int_param(request, name):
    """Read a number from the query string (?game=3). Wrong value -> 400."""
    value = request.query_params.get(name)
    if value is None:
        return None
    try:
        return int(value)
    except ValueError:
        raise ValidationError({name: "Must be a number."})


class StableOrderingMixin:
    """Adds id as the last sort key, so pages don't mix up when values are equal."""

    def filter_queryset(self, queryset):
        queryset = super().filter_queryset(queryset)
        return queryset.order_by(*queryset.query.order_by, "-id")


# ---------- Auth ----------


class RegisterView(APIView):
    authentication_classes = []  # ignore any old token in the header
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        token = Token.objects.create(user=user)
        return Response(
            {"token": token.key, "user": UserSerializer(user).data},
            status=status.HTTP_201_CREATED,
        )


class LoginView(APIView):
    authentication_classes = []
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.validated_data["user"]
        token, _ = Token.objects.get_or_create(user=user)
        return Response({"token": token.key, "user": UserSerializer(user).data})


class LogoutView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        request.auth.delete()  # delete the token, so it can't be used again
        return Response(status=status.HTTP_204_NO_CONTENT)


class MeView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response(UserSerializer(request.user).data)


# ---------- Games ----------


class GameViewSet(StableOrderingMixin, viewsets.ModelViewSet):
    serializer_class = GameSerializer
    permission_classes = [IsAuthenticatedOrReadOnly, IsOwnerOrReadOnly]
    filter_backends = [SearchFilter, OrderingFilter]
    search_fields = ["title", "description"]
    ordering_fields = ["title", "created_at", "top_score", "average_rating", "scores_count"]
    ordering = ["-created_at"]

    def get_queryset(self):
        queryset = Game.objects.select_related("user").annotate(
            scores_count=Count("scores", distinct=True),
            reviews_count=Count("reviews", distinct=True),
            top_score=Coalesce(Max("scores__points"), 0),
            average_rating=Coalesce(Avg("reviews__rating"), 0.0, output_field=FloatField()),
        )
        genre = self.request.query_params.get("genre")
        if genre:
            queryset = queryset.filter(genre=genre)
        username = self.request.query_params.get("username")
        if username:
            queryset = queryset.filter(user__username=username)
        return queryset

    # After saving, load the game again so it has the calculated fields
    def perform_create(self, serializer):
        game = serializer.save()
        serializer.instance = self.get_queryset().get(pk=game.pk)

    def perform_update(self, serializer):
        game = serializer.save()
        serializer.instance = self.get_queryset().get(pk=game.pk)


# ---------- Scores ----------


class ScoreViewSet(
    StableOrderingMixin,
    mixins.ListModelMixin,
    mixins.CreateModelMixin,
    mixins.DestroyModelMixin,
    viewsets.GenericViewSet,
):
    serializer_class = ScoreSerializer
    permission_classes = [IsAuthenticatedOrReadOnly, IsOwnerOrReadOnly]
    filter_backends = [SearchFilter, OrderingFilter]
    search_fields = ["user__username"]
    ordering_fields = ["points", "created_at"]
    ordering = ["-points", "created_at"]

    def get_queryset(self):
        queryset = Score.objects.select_related("user", "game")
        game_id = get_int_param(self.request, "game")
        if game_id is not None:
            queryset = queryset.filter(game_id=game_id)
        username = self.request.query_params.get("username")
        if username:
            queryset = queryset.filter(user__username=username)
        return queryset


# ---------- Reviews ----------


class ReviewViewSet(
    StableOrderingMixin,
    mixins.ListModelMixin,
    mixins.CreateModelMixin,
    mixins.UpdateModelMixin,
    mixins.DestroyModelMixin,
    viewsets.GenericViewSet,
):
    serializer_class = ReviewSerializer
    permission_classes = [IsAuthenticatedOrReadOnly, IsOwnerOrReadOnly]
    filter_backends = [SearchFilter, OrderingFilter]
    search_fields = ["text"]
    ordering_fields = ["rating", "created_at"]
    ordering = ["-created_at"]

    def get_queryset(self):
        queryset = Review.objects.select_related("user")
        game_id = get_int_param(self.request, "game")
        if game_id is not None:
            queryset = queryset.filter(game_id=game_id)
        username = self.request.query_params.get("username")
        if username:
            queryset = queryset.filter(user__username=username)
        return queryset
