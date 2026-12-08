from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static

from main import views as main_views
from django.urls import include, path
from rest_framework.authtoken.views import obtain_auth_token

urlpatterns = [
    path('admin/', admin.site.urls),

    # Приложение услуг
    path('services/', include('services.urls')),

    # Основное приложение
    path('', include('main.urls')),

path('api/', include('services.api_urls')),
path('api/token/', obtain_auth_token, name='api-token'),
path('api-auth/', include('rest_framework.urls')),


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