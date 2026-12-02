from django.db import models


class NewsArticle(models.Model):
    title = models.CharField(
        max_length=200,
        verbose_name='Название новости'
    )

    short_description = models.CharField(
        max_length=300,
        verbose_name='Краткое описание',
        blank=True
    )

    content = models.TextField(
        verbose_name='Содержание'
    )

    image = models.ImageField(
        upload_to='news/',
        verbose_name='Изображение'
    )

    created_at = models.DateTimeField(
        auto_now_add=True,
        verbose_name='Дата создания'
    )

    is_published = models.BooleanField(
        default=True,
        verbose_name='Опубликовано'
    )

    class Meta:
        verbose_name = 'Новость'
        verbose_name_plural = 'Новости'
        ordering = ['-created_at']

    def __str__(self):
        return self.title