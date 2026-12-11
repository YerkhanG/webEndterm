from django.contrib.auth.models import User
from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models


class Game(models.Model):
    GENRE_CHOICES = [
        ("action", "Action"),
        ("puzzle", "Puzzle"),
        ("rpg", "RPG"),
        ("strategy", "Strategy"),
        ("sports", "Sports"),
        ("other", "Other"),
    ]

    title = models.CharField(max_length=100, unique=True)
    description = models.TextField(blank=True)
    genre = models.CharField(max_length=20, choices=GENRE_CHOICES, default="other")
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="games")
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.title


class Score(models.Model):
    game = models.ForeignKey(Game, on_delete=models.CASCADE, related_name="scores")
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="scores")
    points = models.PositiveIntegerField()
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.user.username} - {self.game.title}: {self.points}"


class Review(models.Model):
    game = models.ForeignKey(Game, on_delete=models.CASCADE, related_name="reviews")
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="reviews")
    rating = models.PositiveSmallIntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(5)]
    )
    text = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        # one review per user per game
        constraints = [
            models.UniqueConstraint(fields=["game", "user"], name="one_review_per_user_per_game")
        ]

    def __str__(self):
        return f"{self.user.username} - {self.game.title}: {self.rating}"
