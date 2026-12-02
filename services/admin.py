from django.contrib import admin
from django.utils.html import format_html

from .models import Service


@admin.register(Service)
class ServiceAdmin(admin.ModelAdmin):

    list_display = (
        'title',
        'created_at',
        'is_active',
        'image_preview',
    )

    list_filter = (
        'is_active',
        'created_at',
    )

    search_fields = (
        'title',
        'description',
    )

    readonly_fields = (
        'created_at',
        'image_preview',
    )

    list_per_page = 15

    fieldsets = (
        ('Информация об услуге', {
            'fields': (
                'title',
                'description',
            )
        }),

        ('Фотография', {
            'fields': (
                'image',
                'image_preview',
            )
        }),

        ('Настройки', {
            'fields': (
                'is_active',
                'created_at',
            )
        }),
    )

    @admin.display(description='Предпросмотр')
    def image_preview(self, obj):
        if obj and obj.image:
            return format_html(
                '<img src="{}" style="max-height:100px; '
                'max-width:160px; object-fit:cover;" />',
                obj.image.url
            )

        return 'Изображение не загружено'