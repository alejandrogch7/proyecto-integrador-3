from rest_framework import viewsets
from .models import Task
from .serializers import TaskSerializer

class TaskViewSet(viewsets.ModelViewSet):
    serializer_class = TaskSerializer
    queryset = Task.objects.all()  # ← AÑADE ESTA LÍNEA

    def get_queryset(self):
        user = self.request.user
        project_id = self.request.query_params.get('project')
        if project_id:
            return Task.objects.filter(owner=user, project_id=project_id)
        return Task.objects.filter(owner=user)

    def perform_create(self, serializer):
        serializer.save(owner=self.request.user)