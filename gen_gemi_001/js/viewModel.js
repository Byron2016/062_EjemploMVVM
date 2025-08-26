const UserViewModel = (model) => {
    // --- Private ---
    let userListForView = [];
    const observers = [];

    const notify = () => {
        observers.forEach(observer => observer(userListForView));
    }

    const updateUserList = (usersFromModel) => {
        console.log('ViewModel: Received update from Model.');
        // Lógica de transformación para la vista
        userListForView = usersFromModel.map(user => `<li>${user}</li>`).join('');
        console.log('ViewModel: Formatted data for View. Notifying View.');
        notify();
    }

    // El ViewModel se suscribe a los cambios del Modelo
    model.subscribe(updateUserList);

    // --- Public ---
    return {
        // El ViewModel también tiene su propio sistema de suscripción para la Vista
        subscribe: (observer) => {
            observers.push(observer);
        },
        // Comando que la Vista puede invocar
        addUserCommand: (user) => {
            console.log('ViewModel: Received addUserCommand from View.');
            model.addUser(user);
        },
        // Método para obtener el estado inicial
        init: () => {
            updateUserList(model.getUsers());
        }
    };
};
