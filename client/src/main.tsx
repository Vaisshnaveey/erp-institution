import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

// Redirect relative API calls to the server running at localhost:5000
const BASE_API = "http://localhost:5000";
const _originalFetch = window.fetch.bind(window);
window.fetch = (input: RequestInfo, init?: RequestInit) => {
	let url = input;
	if (typeof input === "string" && input.startsWith("/api/")) {
		url = BASE_API + input;
	}
	// Only add credentials if not already specified
	const fetchInit = { 
		...init, 
		credentials: (init?.credentials || "include") as RequestCredentials 
	};
	return _originalFetch(url, fetchInit);
};

createRoot(document.getElementById("root")!).render(<App />);
