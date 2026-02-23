#!/bin/bash
cd /vercel/share/v0-project

# Ver el historial de commits con versiones
echo "[v0] Viendo historial de git para encontrar v89..."
git log --oneline -20

# Encontrar el commit que corresponde a v89 (el que está en el dropdown)
# Típicamente v89 es el 89º commit o versión guardada
echo ""
echo "[v0] Buscando v89..."

# Listar todas las ramas y tags
git branch -a
git tag -l | grep -i v89

# Si v89 es una rama, hacer checkout
if git show-ref --quiet refs/heads/v89; then
    echo "[v0] Encontré rama v89, haciendo checkout..."
    git checkout v89
    echo "[v0] ✅ v89 restaurada exitosamente"
elif git show-ref --quiet refs/tags/v89; then
    echo "[v0] Encontré tag v89, haciendo checkout..."
    git checkout v89
    echo "[v0] ✅ v89 restaurada exitosamente"
else
    echo "[v0] v89 no encontrada como rama o tag"
    echo "[v0] Mostrando todas las versiones disponibles:"
    git log --oneline -30
fi
