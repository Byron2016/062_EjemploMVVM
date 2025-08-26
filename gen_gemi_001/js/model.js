const UserModel = () => {
    // --- Private ---
    let users = ['Alice', 'Bob', 'Charlie'];
    const observers = [];

    const notify = () => {
        observers.forEach(observer => observer([...users]));
    };

    // --- Public ---
    return {
        subscribe: (observer) => {
            observers.push(observer);
        },
        getUsers: () => [...users], // Devuelve una copia para evitar mutaciones externas
        addUser: (user) => {
            if (user && !users.includes(user)) {
                users.push(user);
                console.log('Model: User added. Notifying observers.');
                notify();
            }
        },
    };
};
