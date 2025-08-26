// Capa de enlace (App.js) - Conecta la Vista con el ViewModel

// 1. Inicialización
const userModel = UserModel();
const userViewModel = UserViewModel(userModel);

// 2. Referencias a los elementos de la Vista (DOM)
const userListElement = document.getElementById("userList");
const addButton = document.getElementById("addButton");
const userInput = document.getElementById("userInput");

// 3. "Data Binding": Conectar el ViewModel a la Vista
// La vista se suscribe a los cambios del ViewModel
userViewModel.subscribe((userListHtml) => {
  console.log("View: Received update from ViewModel. Rendering UI.");
  userListElement.innerHTML = userListHtml;
});

// 4. "Command Binding": Conectar las acciones de la Vista al ViewModel
addButton.addEventListener("click", () => {
  const newUser = userInput.value;
  if (newUser) {
    console.log("View: User clicked add button. Calling ViewModel command.");
    userViewModel.addUserCommand(newUser);
    userInput.value = ""; // Limpiar input
  }
});

// 5. Carga inicial de datos
console.log("App: Initializing first data load.");
userViewModel.init();
