
export const users = [
    {
        id: 1,
        nom: "Enseignant",
        login: "admin",
        role: "admin",
        password: "1234"
    },
    {
        id: 2,
        nom: "Etudiant EMSI",
        login: "emsi",
        role: "normal",
        password: "2026"
    }
];

export function verifierLogin(login, password) {
    return users.find(
        (u) => u.login === login.trim() && u.password === password
    ) ?? null;
}
