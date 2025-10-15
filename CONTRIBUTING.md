# Guía de Contribución

Gracias por tu interés en contribuir al Sistema AgroNor. Esta guía te ayudará a entender cómo participar en el desarrollo del proyecto.

## 📋 Código de Conducta

- Sé respetuoso con todos los colaboradores
- Acepta críticas constructivas
- Enfócate en lo mejor para el proyecto
- Muestra empatía hacia otros miembros de la comunidad

## 🚀 Cómo Contribuir

### 1. Fork y Clone

```bash
# Fork el repositorio en GitHub
# Luego clona tu fork
git clone https://github.com/tu-usuario/Sistema-AgroNor.git
cd Sistema-AgroNor
```

### 2. Crear una Rama

```bash
# Crear rama desde main
git checkout -b feature/nombre-de-tu-feature

# O para correcciones
git checkout -b fix/descripcion-del-fix
```

### 3. Realizar Cambios

- Escribe código limpio y mantenible
- Sigue las convenciones de código del proyecto
- Comenta código complejo cuando sea necesario
- Actualiza la documentación si es necesario

### 4. Commit

Usa mensajes de commit descriptivos siguiendo el formato:

```
tipo(scope): descripción corta

Descripción más detallada si es necesario
```

Tipos de commit:
- `feat`: Nueva funcionalidad
- `fix`: Corrección de bug
- `docs`: Cambios en documentación
- `style`: Formato, punto y coma faltante, etc
- `refactor`: Refactorización de código
- `test`: Agregar tests
- `chore`: Tareas de mantenimiento

Ejemplos:
```bash
git commit -m "feat(clientes): agregar validación de CUIT/CUIL"
git commit -m "fix(pedidos): corregir cálculo de subtotal"
git commit -m "docs(readme): actualizar instrucciones de instalación"
```

### 5. Push y Pull Request

```bash
# Push a tu fork
git push origin feature/nombre-de-tu-feature
```

Luego crea un Pull Request en GitHub con:
- Título descriptivo
- Descripción detallada de los cambios
- Referencias a issues relacionados
- Screenshots si aplica

## 🎨 Estándares de Código

### TypeScript/JavaScript

- Usar TypeScript para todo el código nuevo
- Seguir las reglas de ESLint configuradas
- Usar tipos explícitos, evitar `any`
- Nombres de variables y funciones en español
- Interfaces y tipos en PascalCase

```typescript
// ✅ Bueno
interface Cliente {
  id: number;
  nombre: string;
}

const obtenerClientes = async (): Promise<Cliente[]> => {
  // ...
}

// ❌ Malo
const getClientes = async (): Promise<any> => {
  // ...
}
```

### React

- Usar functional components con hooks
- Un componente por archivo
- Nombres de componentes en PascalCase
- Props con interfaces tipadas

```typescript
// ✅ Bueno
interface ClienteFormProps {
  cliente?: Cliente;
  onSubmit: (data: Cliente) => void;
}

const ClienteForm: React.FC<ClienteFormProps> = ({ cliente, onSubmit }) => {
  // ...
}
```

### CSS/Styling

- Usar Material-UI (MUI) para componentes
- Evitar estilos inline cuando sea posible
- Usar el sistema de theming de MUI

## 🧪 Testing

- Escribir tests para nuevas funcionalidades
- Asegurar que todos los tests pasen antes del PR
- Mantener cobertura de código > 70%

```bash
# Backend
cd backend
npm test

# Frontend
cd frontend
npm test
```

## 📝 Documentación

- Actualizar README.md si cambias funcionalidad principal
- Documentar nuevos endpoints de API
- Agregar JSDoc para funciones complejas
- Actualizar CHANGELOG.md

## 🔍 Revisión de Código

Tu Pull Request será revisado por:
- Cumplimiento de estándares de código
- Funcionalidad correcta
- Tests apropiados
- Documentación actualizada
- No introducir bugs

## ❓ Preguntas

Si tienes preguntas, puedes:
- Abrir un issue en GitHub
- Contactar al equipo: dev@agronor.com

## 📜 Licencia

Al contribuir al proyecto, aceptas que tus contribuciones serán licenciadas bajo la misma licencia del proyecto.

---

¡Gracias por contribuir al Sistema AgroNor! 🌾
