from rest_framework.permissions import BasePermission, SAFE_METHODS


class PublicReadAdminWrite(BasePermission):
    """
    Просмотр данных открыт всем.
    Создание, изменение и удаление доступны только администраторам.
    """

    def has_permission(self, request, view):
        if request.method in SAFE_METHODS:
            return True

        return (
            request.user
            and request.user.is_authenticated
            and request.user.is_staff
        )