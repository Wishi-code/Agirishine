
import mimetypes
from pathlib import Path

from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.http import FileResponse, Http404

from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
)

from .views import home


def serve_uploaded_media(request, path):
    """
    Temporarily serve uploaded produce images from MEDIA_ROOT.
    This allows media URLs to work when DEBUG=False on Render.
    """

    media_root = Path(settings.MEDIA_ROOT).resolve()
    file_path = (media_root / path).resolve()

    # Prevent access to files outside MEDIA_ROOT.
    try:
        file_path.relative_to(media_root)
    except ValueError:
        raise Http404("Image not found.")

    if not file_path.is_file():
        raise Http404("Image not found.")

    content_type, _ = mimetypes.guess_type(file_path.name)

    return FileResponse(
        file_path.open("rb"),
        content_type=content_type or "application/octet-stream",
    )


urlpatterns = [
    path('', home, name='home'),

    path('admin/', admin.site.urls),

    path('api/', include('core.urls')),

    path(
        'api/token/',
        TokenObtainPairView.as_view(),
        name='token_obtain_pair'
    ),

    path(
        'api/token/refresh/',
        TokenRefreshView.as_view(),
        name='token_refresh'
    ),

    # Uploaded images
    path(
        'media/<path:path>',
        serve_uploaded_media,
        name='serve_uploaded_media'
    ),
]
