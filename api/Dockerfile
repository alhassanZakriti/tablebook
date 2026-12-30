FROM python:3.12-slim AS base
# Don't write .pyc files; print logs straight away instead of buffering them.
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1
WORKDIR /app
# Dependencies are copied before the code, so code edits don't reinstall them (layer caching).
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
RUN useradd --create-home app

# Development: adds dev tools and Django's auto-reloading server.
FROM base AS dev
COPY requirements-dev.txt .
RUN pip install --no-cache-dir -r requirements-dev.txt
# app owns the code so `docker compose watch` can update it.
RUN chown app:app /app
COPY --chown=app:app . .
USER app
CMD ["python", "manage.py", "runserver", "0.0.0.0:8000"]

# Production: the last stage, so a plain `docker build` produces this one.
FROM base AS prod
COPY . .
USER app
EXPOSE 8000
CMD ["gunicorn", "config.wsgi:application", "--bind", "0.0.0.0:8000", "--workers", "2"]
