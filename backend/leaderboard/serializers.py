from django.contrib.auth import authenticate
from django.contrib.auth.models import User
from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers
from rest_framework.validators import UniqueTogetherValidator, UniqueValidator

from .models import Game, Review, Score


# ---------- Users / auth ----------


class UserSerializer(serializers.ModelSerializer):
    games_count = serializers.IntegerField(source="games.count", read_only=True)
    scores_count = serializers.IntegerField(source="scores.count", read_only=True)
    reviews_count = serializers.IntegerField(source="reviews.count", read_only=True)

    class Meta:
        model = User
        fields = [
            "id",
            "username",
            "email",
            "date_joined",
            "games_count",
            "scores_count",
            "reviews_count",
        ]


class RegisterSerializer(serializers.ModelSerializer):
    email = serializers.EmailField(
        validators=[UniqueValidator(queryset=User.objects.all(), message="This email is already used.")]
    )
    password = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = ["username", "email", "password"]

    def validate_password(self, value):
        validate_password(value)  # Django's built-in password rules
        return value

    def create(self, validated_data):
        return User.objects.create_user(**validated_data)


class LoginSerializer(serializers.Serializer):
    username = serializers.CharField()
    password = serializers.CharField()

    def validate(self, data):
        user = authenticate(username=data["username"], password=data["password"])
        if user is None:
            raise serializers.ValidationError("Invalid username or password.")
        data["user"] = user
        return data


# ---------- Games / scores / reviews ----------


class GameSerializer(serializers.ModelSerializer):
    # "user" is filled in automatically with the logged-in user
    user = serializers.HiddenField(default=serializers.CurrentUserDefault())
    user_id = serializers.ReadOnlyField()
    username = serializers.ReadOnlyField(source="user.username")
    # these 4 are calculated in the view with annotate()
    scores_count = serializers.IntegerField(read_only=True)
    reviews_count = serializers.IntegerField(read_only=True)
    top_score = serializers.IntegerField(read_only=True)
    average_rating = serializers.SerializerMethodField()

    class Meta:
        model = Game
        fields = [
            "id",
            "title",
            "description",
            "genre",
            "user",
            "user_id",
            "username",
            "created_at",
            "scores_count",
            "reviews_count",
            "top_score",
            "average_rating",
        ]

    def get_average_rating(self, game):
        return round(game.average_rating, 1)


class ScoreSerializer(serializers.ModelSerializer):
    user = serializers.HiddenField(default=serializers.CurrentUserDefault())
    user_id = serializers.ReadOnlyField()
    username = serializers.ReadOnlyField(source="user.username")
    game_title = serializers.ReadOnlyField(source="game.title")

    class Meta:
        model = Score
        fields = ["id", "game", "game_title", "user", "user_id", "username", "points", "created_at"]


class ReviewSerializer(serializers.ModelSerializer):
    user = serializers.HiddenField(default=serializers.CurrentUserDefault())
    user_id = serializers.ReadOnlyField()
    username = serializers.ReadOnlyField(source="user.username")

    class Meta:
        model = Review
        fields = ["id", "game", "user", "user_id", "username", "rating", "text", "created_at"]
        validators = [
            UniqueTogetherValidator(
                queryset=Review.objects.all(),
                fields=["game", "user"],
                message="You already reviewed this game.",
            )
        ]

    def update(self, instance, validated_data):
        validated_data.pop("game", None)  # a review can't be moved to another game
        return super().update(instance, validated_data)
