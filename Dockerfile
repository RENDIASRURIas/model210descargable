# Usamos imagen Node ya construida
FROM node:18-alpine

# Directorio de trabajo
WORKDIR /app

# Copiamos package.json primero
COPY package*.json ./

# Instalamos dependencias
RUN npm install

# Copiamos el resto de archivos
COPY . .

# Exponemos el puerto
EXPOSE 3000

# Comando para iniciar
CMD ["node", "server.js"]
