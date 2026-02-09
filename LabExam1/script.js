const elements = {
    form: document.getElementById("cipherForm"),
    fullname: document.getElementById("fullname"),
    year: document.getElementById("year"),
    course: document.getElementById("course"),
    key: document.getElementById("key"),
    encryptBtn: document.getElementById("encryptBtn"),
    decryptBtn: document.getElementById("decryptBtn"),
    clearBtn: document.getElementById("clearBtn"),
    autoPreview: document.getElementById("autoPreview"),
    copyPlainBtn: document.getElementById("copyPlainBtn"),
    copyResultBtn: document.getElementById("copyResultBtn"),
    plainOutput: document.getElementById("plainOutput"),
    resultOutput: document.getElementById("resultOutput"),
    errorMsg: document.getElementById("errorMsg"),
};

const NAME_PATTERN = /^[A-Za-z\s'.\-]+$/;
const COURSE_PATTERN = /^[A-Za-z0-9\s\-/.]+$/;
const EMPTY_OUTPUT = "—";
let lastMode = "encrypt";

function normalizeSpaces(text) {
    return text.replace(/\s+/g, " ").trim();
}

function setStatus(message, isError = true) {
    elements.errorMsg.textContent = message;
    elements.errorMsg.classList.toggle("success", !isError && message);
}

function getValidatedData(showErrors = true) {
    const nameRaw = normalizeSpaces(elements.fullname.value);
    const yearRaw = elements.year.value.trim();
    const courseRaw = normalizeSpaces(elements.course.value);
    const keyRaw = elements.key.value.trim();

    const errors = [];

    if (!nameRaw) {
        errors.push("Full name is required.");
    } else if (!NAME_PATTERN.test(nameRaw)) {
        errors.push("Full name can contain letters, spaces, apostrophes, and periods only.");
    }

    const yearMatch = yearRaw.match(/[1-4]/);
    const year = yearMatch ? Number(yearMatch[0]) : NaN;
    if (!yearRaw) {
        errors.push("Year level is required.");
    } else if (!Number.isInteger(year) || year < 1 || year > 4) {
        errors.push("Year level must include a number from 1 to 4.");
    }

    if (!courseRaw) {
        errors.push("Course is required.");
    } else if (!COURSE_PATTERN.test(courseRaw)) {
        errors.push("Course can contain letters, numbers, spaces, hyphens, and slashes only.");
    }

    const key = Number(keyRaw);
    if (!keyRaw) {
        errors.push("Key is required.");
    } else if (!Number.isInteger(key) || key < 1 || key > 25) {
        errors.push("Key must be an integer from 1 to 25.");
    }

    if (errors.length) {
        if (showErrors) {
            setStatus(errors[0], true);
        }
        return null;
    }

    if (showErrors) {
        setStatus("", true);
    }

    const plainText = `${nameRaw.toUpperCase()} | ${year} | ${courseRaw.toUpperCase()}`;
    if (showErrors) {
        elements.plainOutput.textContent = plainText;
    }

    return { plainText, key };
}

function caesarCipher(text, key, mode) {
    let result = "";
    const shift = ((key % 26) + 26) % 26;

    for (let i = 0; i < text.length; i++) {
        const char = text[i];

        if (char >= "A" && char <= "Z") {
            const x = char.charCodeAt(0) - 65;
            const shifted = mode === "encrypt" ? (x + shift) % 26 : (x - shift + 26) % 26;
            result += String.fromCharCode(shifted + 65);
        } else {
            result += char;
        }
    }
    return result;
}

function encryptText() {
    lastMode = "encrypt";
    renderResult("encrypt", true);
}

function decryptText() {
    lastMode = "decrypt";
    renderResult("decrypt", true);
}

function renderResult(mode, showErrors) {
    const data = getValidatedData(showErrors);
    if (!data) {
        if (showErrors) {
            elements.resultOutput.textContent = EMPTY_OUTPUT;
        }
        return;
    }

    elements.plainOutput.textContent = data.plainText;
    elements.resultOutput.textContent = caesarCipher(data.plainText, data.key, mode);
}

function clearAll() {
    elements.fullname.value = "";
    elements.year.value = "";
    elements.course.value = "";
    elements.key.value = "";
    elements.plainOutput.textContent = EMPTY_OUTPUT;
    elements.resultOutput.textContent = EMPTY_OUTPUT;
    setStatus("", true);
    updateButtonState();
}

function updateButtonState() {
    const data = getValidatedData(false);
    const canProceed = Boolean(data);
    elements.encryptBtn.disabled = !canProceed;
    elements.decryptBtn.disabled = !canProceed;
    elements.copyPlainBtn.disabled = !canProceed;

    if (canProceed && data) {
        setStatus("", true);
        elements.plainOutput.textContent = data.plainText;
        if (elements.autoPreview.checked) {
            elements.resultOutput.textContent = caesarCipher(data.plainText, data.key, lastMode);
        }
    } else {
        elements.plainOutput.textContent = EMPTY_OUTPUT;
        elements.resultOutput.textContent = EMPTY_OUTPUT;
    }

    elements.copyResultBtn.disabled = elements.resultOutput.textContent === EMPTY_OUTPUT;
}

async function copyToClipboard(text, successMessage) {
    if (!text || text === EMPTY_OUTPUT) return;

    try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(text);
            setStatus(successMessage, false);
        } else {
            throw new Error("Clipboard unavailable");
        }
    } catch (error) {
        setStatus("Unable to copy. Please copy manually.", true);
    }
}

function addRipple(e) {
    const button = e.currentTarget;
    const rect = button.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    button.style.setProperty("--x", `${x}px`);
    button.style.setProperty("--y", `${y}px`);
}

elements.encryptBtn.addEventListener("click", encryptText);
elements.decryptBtn.addEventListener("click", decryptText);
elements.clearBtn.addEventListener("click", clearAll);
elements.copyPlainBtn.addEventListener("click", () =>
    copyToClipboard(elements.plainOutput.textContent, "Plaintext copied.")
);
elements.copyResultBtn.addEventListener("click", () =>
    copyToClipboard(elements.resultOutput.textContent, "Result copied.")
);
elements.autoPreview.addEventListener("change", updateButtonState);

document.querySelectorAll("button").forEach((btn) => {
    btn.addEventListener("click", addRipple);
});

elements.form.addEventListener("submit", (event) => {
    event.preventDefault();
    encryptText();
});

[elements.fullname, elements.year, elements.course, elements.key].forEach((input) => {
    input.addEventListener("input", updateButtonState);
    input.addEventListener("blur", updateButtonState);
});

updateButtonState();