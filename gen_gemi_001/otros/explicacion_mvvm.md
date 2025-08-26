# Explicación Detallada: Patrón MVVM con Factory Functions

Este documento desglosa la implementación de un patrón de diseño Model-View-ViewModel (MVVM) utilizando JavaScript moderno (ES6) y el patrón de creación "Factory Function" en lugar de clases. El objetivo es ilustrar cómo separar las responsabilidades de una aplicación en capas bien definidas.

## El Objetivo de MVVM

El patrón MVVM busca una separación limpia entre la lógica de negocio (los datos), la presentación (la interfaz de usuario) y el estado de la vista. Esto resulta en un código más fácil de probar, mantener y escalar.

- **Model**: La fuente de la verdad. Contiene los datos y la lógica de negocio. Es agnóstico a la UI.
- **View**: La interfaz de usuario (HTML). Es "tonta", se limita a mostrar datos y a capturar las acciones del usuario.
- **ViewModel**: El intermediario. Prepara los datos del Modelo para que la Vista pueda mostrarlos fácilmente y maneja las acciones que la Vista le envía.

---

## Análisis de los Archivos

### 1. La Vista (`index.html`)

La vista es la capa más simple. Es puro HTML con identificadores (`id`) para que el código JavaScript pueda encontrar y manipular los elementos.

```html
<!-- ... -->
<div id="app">
    <!-- ... -->
    <input type="text" id="userInput" ...>
    <button id="addButton">Añadir Usuario</button>
    <!-- ... -->
    <ul id="userList"></ul>
</div>

<script src="model.js"></script>
<script src="viewModel.js"></script>
<script src="app.js"></script>
<!-- ... -->
```

**Responsabilidades:**
- Estructurar el contenido semánticamente.
- Proporcionar "ganchos" (IDs) para la manipulación del DOM.
- No contener ninguna lógica de aplicación. Carga los scripts en el orden correcto para que la lógica se ejecute.

### 2. El Modelo (`model.js`)

El Modelo gestiona los datos. En este caso, una simple lista de usuarios. No sabe (ni le importa) cómo se mostrarán estos datos.

```javascript
const UserModel = () => {
    // --- Private ---
    let users = ['Alice', 'Bob', 'Charlie'];
    const observers = [];

    const notify = () => {
        observers.forEach(observer => observer([...users]));
    };

    // --- Public ---
    return {
        subscribe: (observer) => { ... },
        getUsers: () => [...users],
        addUser: (user) => {
            // ... lógica para añadir usuario ...
            notify(); // Notifica a los observadores
        },
    };
};
```

**Responsabilidades:**
- **Contener el estado:** El array `users` es la fuente de la verdad.
- **Implementar la lógica de negocio:** La lógica para añadir un usuario (evitar duplicados, etc.).
- **Notificar cambios:** Implementa un sistema de suscripción (patrón Observer). Cuando los datos cambian (tras llamar a `addUser`), invoca a la función `notify()`, que a su vez ejecuta las funciones (callbacks) de todos sus suscriptores.

### 3. El ViewModel (`viewModel.js`)

Este es el corazón de la arquitectura. Conecta el Modelo con la Vista sin conocer directamente a ninguno de los dos.

```javascript
const UserViewModel = (model) => {
    // ...
    // El ViewModel se suscribe a los cambios del Modelo
    model.subscribe(updateUserList);

    // --- Public ---
    return {
        // El ViewModel también tiene su propio sistema de suscripción para la Vista
        subscribe: (observer) => { ... },
        // Comando que la Vista puede invocar
        addUserCommand: (user) => {
            model.addUser(user);
        },
        // ...
    };
};
```

**Responsabilidades:**
- **Escuchar al Modelo:** Se suscribe al `UserModel` para ser notificado cuando los datos cambien.
- **Mantener el Estado de la Vista:** Cuando el Modelo le notifica un cambio, el ViewModel toma los datos crudos (ej: `['Alice', 'Bob']`) y los transforma en algo que la Vista pueda usar directamente (ej: `"<li>Alice</li><li>Bob</li>"`).
- **Exponer Comandos:** Proporciona métodos públicos como `addUserCommand`. La Vista no llama directamente a `model.addUser()`, sino que invoca un "comando" en el ViewModel. Esto permite añadir lógica adicional en el ViewModel si fuera necesario.
- **Ser Observable:** Expone su propio sistema de suscripción para que la capa de enlace (`app.js`) pueda reaccionar a los cambios en el estado del ViewModel.

### 4. La Capa de Enlace (`app.js`)

En un framework como Vue o React, esta capa es automática y se conoce como "data-binding". Aquí la creamos manualmente para entender el concepto.

```javascript
// 1. Inicialización
const userModel = UserModel();
const userViewModel = UserViewModel(userModel);

// 2. Referencias a la Vista
const userListElement = document.getElementById('userList');
// ...

// 3. Data Binding: Conectar ViewModel -> Vista
userViewModel.subscribe((userListHtml) => {
    userListElement.innerHTML = userListHtml;
});

// 4. Command Binding: Conectar Vista -> ViewModel
addButton.addEventListener('click', () => {
    userViewModel.addUserCommand(userInput.value);
});

// 5. Carga inicial
userViewModel.init();
```

**Responsabilidades:**
- **Pegamento:** Es el único fichero que conoce tanto al ViewModel como a los elementos de la Vista (DOM).
- **Binding de Datos (ViewModel -> Vista):** Se suscribe al ViewModel. Cuando el ViewModel le notifica que el estado de la vista ha cambiado, el callback actualiza el `innerHTML` del elemento `<ul>`.
- **Binding de Comandos (Vista -> ViewModel):** Añade `event listeners` a los elementos de la Vista. Cuando el usuario hace clic en el botón, el listener invoca el comando `addUserCommand` en el ViewModel.

---

## Diagrama de Flujo de Datos

Para entenderlo mejor, veamos el flujo cuando un usuario añade un nombre:

1.  **Usuario (Vista)**: Escribe "David" en el `<input>` y hace clic en el `<button>`.
2.  **`app.js` (Binding)**: El `addEventListener` del botón se dispara. Llama a `userViewModel.addUserCommand("David")`.
3.  **ViewModel**: El método `addUserCommand` recibe la petición y la delega al modelo, llamando a `userModel.addUser("David")`.
4.  **Model**: El método `addUser` añade "David" a su array privado `users`. Al terminar, llama a `notify()`.
5.  **Model (Notificación)**: `notify()` invoca el callback que el ViewModel le registró. En este caso, la función `updateUserList` del ViewModel.
6.  **ViewModel**: `updateUserList` se ejecuta. Pide la nueva lista de usuarios al modelo, la formatea a HTML (`<li>...</li>`) y la guarda en su estado interno. Finalmente, llama a su propio `notify()`.
7.  **ViewModel (Notificación)**: `notify()` invoca el callback que `app.js` le registró.
8.  **`app.js` (Binding)**: El callback de la suscripción al ViewModel se ejecuta. Toma el string de HTML y actualiza la propiedad `innerHTML` del elemento `<ul>` en la Vista.
9.  **Usuario (Vista)**: Ve que "David" ha aparecido en la lista.

Este flujo, aunque parece largo, asegura que cada capa solo tenga una responsabilidad, haciendo el sistema predecible y fácil de depurar.