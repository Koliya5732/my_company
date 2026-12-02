from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static

from main import views as main_views


urlpatterns = [
    path('admin/', admin.site.urls),

    # Приложение услуг
    path('services/', include('services.urls')),

    # Основное приложение
    path('', include('main.urls')),
]

# Обработка загруженных изображений
if settings.DEBUG:
    urlpatterns += static(
        settings.MEDIA_URL,
        document_root=settings.MEDIA_ROOT
    )

# Неизвестные адреса
urlpatterns += [
    path(
        '<path:unknown_path>',
        main_views.unknown_section,
        name='unknown-section'
    ),
]