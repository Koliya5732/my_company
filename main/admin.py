from django.contrib import admin
from django.utils.html import format_html

from .models import NewsArticle


@admin.register(NewsArticle)
class NewsArticleAdmin(admin.ModelAdmin):

    list_display = (
        'title',
        'created_at',
        'is_published',
        'image_preview',
    )

    list_filter = (
        'is_published',
        'created_at',
    )

    search_fields = (
        'title',
        'short_description',
        'content',
    )

    readonly_fields = (
        'created_at',
        'image_preview',
    )

    date_hierarchy = 'created_at'

    list_per_page = 15

    fieldsets = (
        ('Основная информация', {
            'fields': (
                'title',
                'short_description',
                'content',
            )
        }),

        ('Изображение', {
            'fields': (
                'image',
                'image_preview',
            )
        }),

        ('Публикация', {
            'fields': (
                'is_published',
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