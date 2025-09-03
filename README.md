
# Back3

Este proyecto expone endpoints de **Users, Pets y Adoptions**.  
En este Proyecto se agrega:

- **Swagger** (OpenAPI) para el módulo **Users** en `/api-docs`.
- **Tests funcionales** (Mocha + Supertest + mongodb-memory-server) para **adoption.router.js**.
- **Dockerfile** para construir y ejecutar la app en Docker.
- **README** con guía para Docker y link a Docker Hub.

---

## 🚀 Ejecutar local

```bash
npm install
npm run dev
# Variables necesarias:
# MONGO_URI=mongodb+srv://...
# PORT=8080 (opcional)
```

Swagger UI: `http://localhost:8080/api-docs`

---

## 🧪 Tests funcionales (adoption.router.js)

Las pruebas usan **mongodb-memory-server**, por lo que no hace falta una base real.

```bash
npm test
```

Qué cubren:
- `GET /api/adoptions` lista adopciones
- `GET /api/adoptions/:aid` devuelve 404 si no existe
- `POST /api/adoptions/:uid/:pid` casos
  - ✅ adopción exitosa
  - ❌ usuario no existe (404)
  - ❌ mascota no existe (404)
  - ❌ mascota ya adoptada (400)

---

## 📚 Swagger (Users)

- Ruta: `GET /api-docs`
- Documento: `src/docs/openapi.json`
- Cubre endpoints de `/api/users`:
  - `GET /api/users`
  - `GET /api/users/{uid}`
  - `PUT /api/users/{uid}`
  - `DELETE /api/users/{uid}`

---

## 🐳 Docker

### Construir imagen

```bash
docker build -t back3:latest .
```

### Ejecutar contenedor

```bash
docker run -d --name back3 -p 8080:8080   -e MONGO_URI="mongodb+srv://<usuario>:<pass>@<host>/<db>?retryWrites=true&w=majority"   -e PORT=8080   back3:latest
```

> La app escucha en `PORT` (default 8080) y requiere `MONGO_URI` válido.

---


1. **Login**

```bash
docker login
```

2. **Taggear** y **push** 

```bash
export DH_USER="tomasrodriguez20" 
export IMAGE="back3"
export TAG="latest"

docker tag back3:latest ${DH_USER}/${IMAGE}:${TAG}
docker push ${DH_USER}/${IMAGE}:${TAG}
```

3. **Link público**:  
**Docker Hub:** https://hub.docker.com/r/tomasrodriguez20/back3

**Docker RUN:** docker run -d --name back3 -p 8080:8080 ^
  -e MONGO_URI="mongodb+srv://tomirodriguezcabrera:bLDL7N4Ni5jR6Izt@adoptme.xhzj3dy.mongodb.net/back3?retryWrites=true&w=majority" ^
  -e PORT=8080 ^
  tomasrodriguez20/back3:latest
---

## 📎 Notas

- El servidor exporta `app` y no levanta `listen` ni conecta a DB cuando `NODE_ENV=test`, para permitir los tests con DB en memoria


> **Windows (CMD)**
> El script de `npm test` usa `cross-env` para que funcione en Windows, macOS y Linux sin cambios.

