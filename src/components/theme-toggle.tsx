import { ThemeContext } from "@/provider/ThemeProvider";
import { Moon, Sun } from "lucide-react";
import { useContext } from "react";

export default function ThemeToggleButton() {
    const themeContext = useContext(ThemeContext);
    if (!themeContext) return null;
    const { theme, setTheme } = themeContext;
    return (
        <button
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className="p-2 border rounded-full cursor-pointer"
        >
            {theme === "dark" ?
                <Sun />
                :
                <Moon />
            }
        </button>
    );
}
