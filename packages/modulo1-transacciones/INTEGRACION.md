# Guía de Integración - Módulo 1

## 🔌 Dependencias de Otros Módulos

### Módulo 2: Categorías (Entrada)
El Módulo 1 consume categorías del Módulo 2.

```python
# Backend: Validar categorias
MODULE2_API = os.getenv("MODULE2_API", "http://localhost:5002/api")

async def validar_categoria(categoria_id: str) -> bool:
    async with AsyncClient() as client:
        response = await client.get(f"{MODULE2_API}/categorias/{categoria_id}")
        return response.status_code == 200
```

**Integración:**
- [ ] Módulo 2 tiene endpoint `GET /api/categorias/{id}`
- [ ] Responde con estructura esperada
- [ ] URL configurada en `.env` del Módulo 1

---

### Módulo 4: Usuarios (Entrada)
El Módulo 1 valida usuarios del Módulo 4 (próxima fase).

```python
# Próximamente: JWT validation
MODULO4_API = os.getenv("MODULE4_API", "http://localhost:5004/api")
```

**Integración:**
- [ ] Módulo 4 tiene endpoint `POST /api/auth/login`
- [ ] Genera JWT tokens
- [ ] Middleware de autenticación implementado

---

### Módulo 3: Reportes (Salida)
El Módulo 3 consulta datos del Módulo 1.

```python
# Módulo 3 usará estos endpoints:
GET /api/transacciones?usuario_id=xxx&skip=0&limit=100
GET /api/transacciones/resumen/mensual?usuario_id=xxx
```

**Checklist:**
- [x] Endpoints disponibles
- [x] Datos bien formateados
- [x] Paginación funcionando

---

## 📝 Variables de Entorno

### Backend (.env)
```env
# Servidor
PORT=5001
DEBUG=True

# Database
DATABASE_URL=mongodb://localhost:27017
DATABASE_NAME=gestion_hogar

# CORS
CORS_ORIGINS=http://localhost:3000,http://localhost:3001

# JWT (cuando Módulo 4 esté listo)
JWT_SECRET_KEY=tu_secret_super_seguro
JWT_ALGORITHM=HS256

# APIs de otros módulos
MODULE2_API=http://localhost:5002/api
MODULE3_API=http://localhost:5003/api
MODULE4_API=http://localhost:5004/api
```

### Frontend (.env)
```env
REACT_APP_API_URL=http://localhost:5001/api
REACT_APP_MODULE2_API=http://localhost:5002/api
REACT_APP_MODULE4_API=http://localhost:5004/api
```

---

## 🧪 Testing de Integración

### Script para testear
```bash
# Health check
curl http://localhost:5001/health

# Crear transacción
curl -X POST http://localhost:5001/api/transacciones \
  -H "Content-Type: application/json" \
  -d '{
    "descripcion":"Test",
    "monto":100,
    "categoria_id":"comida",
    "usuario_id":"1",
    "tipo":"gasto"
  }'

# Ver documentación interactiva
# Abrir: http://localhost:5001/docs
```

---

## 📊 Puertos Asignados

| Módulo | Backend | Frontend |
|--------|---------|----------|
| 1 - Transacciones | 5001 | 3000 |
| 2 - Categorías | 5002 | 3001 |
| 3 - Reportes | 5003 | 3002 |
| 4 - Usuarios | 5004 | 3003 |

---

## ✓ Checklist de Integración

### Fase 1: Hoy
- [x] Módulo 1 Backend funcionando
- [x] Módulo 1 Frontend funcionando
- [ ] Base de datos MongoDB configurada

### Fase 2: Próxima semana
- [ ] Módulo 2 tiene endpoints de categorías
- [ ] Módulo 1 valida categorías con Módulo 2
- [ ] Módulo 3 consume datos de Módulo 1

### Fase 3: Después
- [ ] Módulo 4 autenticación completa
- [ ] JWT integrado en todos los módulos
- [ ] Permisos implementados

### Fase 4: Final
- [ ] Testing end-to-end completo
- [ ] Deploy en producción
- [ ] Documentación finalizada

---

## 🔗 URLs Importantes

- **Módulo 1 Backend**: http://localhost:5001
- **Swagger/Docs**: http://localhost:5001/docs
- **ReDoc**: http://localhost:5001/redoc
- **Módulo 1 Frontend**: http://localhost:3000

---

**Last Updated**: Abril 2024
