from django.db import models


class Service(models.Model):
    title = models.CharField(
        max_length=200,
        verbose_name='Название услуги'
    )

    description = models.TextField(
        verbose_name='Описание'
    )

    image = models.ImageField(
        upload_to='services/',
        verbose_name='Изображение'
    )

    created_at = models.DateTimeField(
        auto_now_add=True,
        verbose_name='Дата создания'
    )

    is_active = models.BooleanField(
        default=True,
        verbose_name='Активна'
    )

    class Meta:
        verbose_name = 'Услуга'
        verbose_name_plural = 'Услуги'
        ordering = ['title']

    def __str__(self):
        return self.title