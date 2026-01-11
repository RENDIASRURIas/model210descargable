# Landing Page: Model 210 PDF Guide

Landing page para captar leads a cambio de un PDF sobre deducciones del Modelo 210.

## 📧 CÓMO FUNCIONA EL FLUJO DE EMAILS

Cuando un usuario rellena el formulario:

1. **Se guarda en SQLite** - Base de datos local con todos los leads
2. **Email al usuario** - Recibe email en polaco con enlace de descarga del PDF
3. **Email a ti (admin)** - Recibes notificación en `info@pgkhiszpania.com` con los datos del lead

### Email que recibe el usuario (en polaco):
```
Asunto: Twój przewodnik Model 210 - Gotowy do pobrania!
Contenido:
- Mensaje de agradecimiento
- Botón grande para descargar PDF
- Enlace directo al PDF
- Info de contacto PGK
```

### Email que recibes tú (admin):
```
Asunto: 🔔 Nowy lead: [Nombre] [Apellido]
Contenido:
- Tabla con todos los datos del lead
- Fecha y hora
- IP del usuario
- Sugerencia: "Contacta en las próximas 24-48h para máxima conversión"
```

---

## 📁 Archivos creados

```
podatkipdf/
├── index.html          # Landing page (diseño PGK)
├── server.js           # Backend Express + SQLite + Nodemailer
├── package.json        # Dependencias (incluye nodemailer)
├── docker-compose.yml  # Configuración Docker con credenciales email
├── deploy.sh           # Script de deploy automático
├── .gitignore         # Archivos ignorados
├── public/             # Carpeta para el PDF (crear manualmente)
└── README.md          # Este archivo
```

---

## 🚀 Cómo desplegar en Dokploy

### Paso 1: Crear la carpeta public y añadir el PDF

```bash
# En tu ordenador Mac
cd "/Users/nataliasikora/Documents/Paginas webs/podatkipdf"
mkdir -p public

# Copiar tu PDF a public/
# El PDF debe llamarse: przewodnik-model-210.pdf
```

**¿Aún no tienes el PDF?** Crea un PDF placeholder por ahora:
```bash
# Crear un PDF temporal (puedes reemplazarlo después)
echo "PDF placeholder - Reemplazar con el guía real" > public/przewodnik-model-210.pdf.txt
```

### Paso 2: Subir archivos al servidor

**Opción A: Usar SCP desde tu Mac**

```bash
cd "/Users/nataliasikora/Documents/Paginas webs/podatkipdf"
bash deploy.sh
```

**Opción B: Manualmente por SSH**

```bash
# Conectar al servidor
ssh -p 22 root@209.74.72.83

# Crear carpeta
mkdir -p /root/landing-210/public
cd /root/landing-210

# Crear archivos (copiar y pegar el contenido)
nano server.js       # Pegar contenido del archivo
nano index.html      # Pegar contenido del archivo
nano package.json    # Pegar contenido del archivo
nano docker-compose.yml  # Pegar contenido del archivo
```

### Paso 3: Configurar el dominio

**En tu proveedor de dominios:**

Añade un registro DNS tipo A:

```
Tipo: A
Nombre: guias
Valor: 209.74.72.83
TTL: 3600 (o el mínimo disponible)
```

Esto creará: `guias.podatkihiszpania.com` → `209.74.72.83`

### Paso 4: Desplegar en Dokploy

1. **Entra a Dokploy:**
   ```
   http://209.74.72.83:3000
   ```

2. **Crea nueva aplicación:**
   - Click en "Create Application" / "New Stack"
   - Selecciona "Docker Compose"
   - Nombre: `landing-210`
   - O pega el contenido de `docker-compose.yml`

3. **Deploy!**
   - Click en "Deploy"

### Paso 5: Probar emails

```bash
# Test de email
curl http://guias.podatkihiszpania.com/api/test-email

# Deberías recibir un email en info@pgkhiszpania.com
```

---

## 📊 Ver los leads captados

### Opción 1: Via email (FÁCIL)

Cada vez que alguien rellena el formulario, recibes un email automáticamente en `info@pgkhiszpania.com` con todos los datos.

### Opción 2: Base de datos

```bash
ssh -p 22 root@209.74.72.83

# Entrar a la carpeta
cd /root/landing-210

# Ver base de datos
sqlite3 data/leads.db

# En SQLite:
sqlite> .headers on
sqlite> .mode column
sqlite> SELECT * FROM leads;
sqlite> .quit
```

### Opción 3: Exportar a CSV

```bash
curl http://guias.podatkihiszpania.com/api/leads/export -o leads.csv
```

---

## 🔗 Endpoints útiles

| Endpoint | Descripción |
|----------|-------------|
| `GET /` | Landing page |
| `GET /health` | Health check |
| `GET /przewodnik-model-210.pdf` | Descargar PDF |
| `POST /api/lead` | Guardar lead (form action) |
| `GET /api/leads` | Ver todos los leads (JSON) |
| `GET /api/leads/export` | Exportar CSV |
| `GET /api/test-email` | Probar configuración email |

---

## 🔒 Seguridad

**IMPORTANTE:** Los endpoints `/api/leads` y `/api/leads/export` son públicos.

Para protegerlos, añade autenticación básica en `server.js`:

```javascript
// Middleware simple de autenticación
const authMiddleware = (req, res, next) => {
  const auth = req.headers.authorization;
  const token = process.env.ADMIN_TOKEN || 'tu_password_secreta';

  if (auth === `Bearer ${token}`) {
    next();
  } else {
    res.status(401).json({ error: 'Unauthorized' });
  }
};

// Aplicar a endpoints sensibles
app.get('/api/leads', authMiddleware, (req, res) => { ... });
app.get('/api/leads/export', authMiddleware, (req, res) => { ... });
```

---

## 📝 Estructura de la base de datos

```sql
CREATE TABLE leads (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  surname TEXT NOT NULL,
  email TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  ip_address TEXT
);
```

---

## 🐛 Troubleshooting

**No llegan los emails:**
```bash
# Ver logs del contenedor
docker logs landing-210-1

# Verificar configuración SMTP
curl http://guias.podatkihiszpania.com/api/test-email?email=tu_email_personal@gmail.com
```

**Error 404 en PDF:**
- Asegúrate que el archivo existe: `public/przewodnik-model-210.pdf`
- Verifica que la carpeta `public` está montada en el volumen Docker

**DNS no propaga:**
- Puede tardar 24-48 horas
- Verifica con: `dig guias.podatkihiszpania.com`

**Problemas con Dokploy:**
- Verifica que Traefik está corriendo: `docker ps | grep traefik`
- Revisa los labels de Traefik en docker-compose.yml

---

## ✅ Checklist antes de lanzar

- [ ] PDF creado y guardado en `public/przewodnik-model-210.pdf`
- [ ] Archivos subidos al servidor
- [ ] DNS configurado (`guias.podatkihiszpania.com`)
- [ ] Deploy en Dokploy completado
- [ ] Test de email enviado (`/api/test-email`)
- [ ] Landing page accesible en navegador
- [ ] Formulario rellenado y emails recibidos
- [ ] Base de datos guardando leads correctamente
