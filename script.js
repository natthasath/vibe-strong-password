// ============================================================================
// CONSTANTS & DATA
// ============================================================================

// Common passwords blacklist (top 100 most common passwords)
const COMMON_PASSWORDS = [
    'password', 'password123', '123456', '12345678', '123456789', 'qwerty', 'abc123',
    'monkey', '1234567', 'letmein', 'trustno1', 'dragon', 'baseball', 'iloveyou',
    'master', 'sunshine', 'ashley', 'bailey', 'passw0rd', 'shadow', '123123',
    'admin', 'admin123', 'root', 'toor', 'pass', 'test', 'guest', 'info',
    'welcome', 'login', 'qwertyuiop', 'solo', 'passw0rd', 'starwars', 'football',
    'charlie', 'aa123456', 'donald', 'password1', 'qwerty123', 'zxcvbnm', 'access',
    'killer', 'superman', 'michael', 'pussy', 'fuckyou', 'asshole', 'jennifer',
    'jordan', 'princess', 'starwars', 'abcd1234', 'computer', 'tigger', '123qwe',
    'security', 'maverick', 'whatever', 'test123', 'mypass', 'jesus', 'mustang',
    'ninja', 'photoshop', 'batman', 'hunter', 'ranger', 'buster', 'soccer'
];

// Dictionary words (common English words)
const DICTIONARY_WORDS = [
    'hello', 'world', 'love', 'happy', 'good', 'great', 'awesome', 'amazing',
    'beautiful', 'wonderful', 'fantastic', 'super', 'excellent', 'perfect', 'best',
    'computer', 'internet', 'network', 'server', 'database', 'system', 'windows',
    'linux', 'apple', 'google', 'facebook', 'twitter', 'instagram', 'youtube',
    'welcome', 'hello', 'goodbye', 'thanks', 'please', 'sorry', 'excuse'
];

// ============================================================================
// DOM ELEMENTS
// ============================================================================

let passwordInput, usernameInput, emailInput, websiteInput;
let togglePassword, copyPassword;
let strengthMeter, strengthBar, strengthLabel;
let resultSummary, resultIcon, resultText, resultDetail;
let generateBtn, passwordLength, lengthValue;
let generatedPasswordSection, generatedPassword, copyGenerated, useGenerated;

// ============================================================================
// INITIALIZATION
// ============================================================================

document.addEventListener('DOMContentLoaded', () => {
    initializeElements();
    attachEventListeners();
    checkPassword();
});

function initializeElements() {
    // Input elements
    passwordInput = document.getElementById('passwordInput');
    usernameInput = document.getElementById('usernameInput');
    emailInput = document.getElementById('emailInput');
    websiteInput = document.getElementById('websiteInput');
    
    // Control buttons
    togglePassword = document.getElementById('togglePassword');
    copyPassword = document.getElementById('copyPassword');
    
    // Strength meter
    strengthMeter = document.getElementById('strengthMeter');
    strengthBar = document.getElementById('strengthBar');
    strengthLabel = document.getElementById('strengthLabel');
    
    // Result summary
    resultSummary = document.getElementById('resultSummary');
    resultIcon = document.getElementById('resultIcon');
    resultText = document.getElementById('resultText');
    resultDetail = document.getElementById('resultDetail');
    
    // Password generator
    generateBtn = document.getElementById('generateBtn');
    passwordLength = document.getElementById('passwordLength');
    lengthValue = document.getElementById('lengthValue');
    generatedPasswordSection = document.getElementById('generatedPasswordSection');
    generatedPassword = document.getElementById('generatedPassword');
    copyGenerated = document.getElementById('copyGenerated');
    useGenerated = document.getElementById('useGenerated');
}

function attachEventListeners() {
    // Password input events
    passwordInput.addEventListener('input', checkPassword);
    usernameInput.addEventListener('input', checkPassword);
    emailInput.addEventListener('input', checkPassword);
    websiteInput.addEventListener('input', checkPassword);
    
    // Toggle password visibility
    togglePassword.addEventListener('click', handleTogglePassword);
    
    // Copy password
    copyPassword.addEventListener('click', handleCopyPassword);
    
    // Password length slider
    passwordLength.addEventListener('input', handlePasswordLengthChange);
    
    // Generate password
    generateBtn.addEventListener('click', handleGeneratePassword);
    
    // Copy generated password
    copyGenerated.addEventListener('click', handleCopyGenerated);
    
    // Use generated password
    useGenerated.addEventListener('click', handleUseGenerated);
}

// ============================================================================
// EVENT HANDLERS
// ============================================================================

function handleTogglePassword() {
    const type = passwordInput.type === 'password' ? 'text' : 'password';
    passwordInput.type = type;
    togglePassword.textContent = type === 'password' ? '👁️' : '🙈';
}

async function handleCopyPassword() {
    try {
        await navigator.clipboard.writeText(passwordInput.value);
        showToast('คัดลอกรหัสผ่านแล้ว! 📋');
        flashCopyButton(copyPassword);
    } catch (err) {
        console.error('Failed to copy:', err);
        showToast('ไม่สามารถคัดลอกได้ ❌');
    }
}

function handlePasswordLengthChange() {
    lengthValue.textContent = passwordLength.value;
}

function handleGeneratePassword() {
    const length = parseInt(passwordLength.value);
    const password = generateStrongPassword(length);
    generatedPassword.value = password;
    generatedPasswordSection.classList.remove('hidden');
    showToast('สร้างรหัสผ่านสำเร็จ! ✨');
}

async function handleCopyGenerated() {
    try {
        await navigator.clipboard.writeText(generatedPassword.value);
        showToast('คัดลอกรหัสผ่านแล้ว! 📋');
        flashCopyButton(copyGenerated);
    } catch (err) {
        console.error('Failed to copy:', err);
        showToast('ไม่สามารถคัดลอกได้ ❌');
    }
}

function handleUseGenerated() {
    passwordInput.value = generatedPassword.value;
    checkPassword();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast('นำรหัสผ่านไปตรวจสอบแล้ว! ✅');
}

// ============================================================================
// MAIN PASSWORD VALIDATION
// ============================================================================

function checkPassword() {
    const password = passwordInput.value;
    const username = usernameInput.value.trim();
    const email = emailInput.value.trim();
    const website = websiteInput.value.trim();

    if (!password) {
        resetRules();
        strengthMeter.classList.add('hidden');
        resultSummary.classList.add('hidden');
        copyPassword.disabled = true;
        return;
    }

    copyPassword.disabled = false;

    const rules = {
        length: password.length >= 11,
        lowercase: /[a-z]/.test(password),
        uppercase: /[A-Z]/.test(password),
        number: /[0-9]/.test(password),
        special: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password),
        dictionary: !containsDictionaryWord(password),
        common: !isCommonPassword(password),
        username: !username || !isSimilar(password, username),
        email: !email || !isSimilar(password, email),
        website: !website || !isSimilar(password, website),
        predictable: !isPredictable(password)
    };

    updateRuleUI(rules);
    updateStrengthMeter(rules);
    updateResultSummary(rules);
}

// ============================================================================
// UI UPDATE FUNCTIONS
// ============================================================================

function updateRuleUI(rules) {
    Object.keys(rules).forEach(key => {
        const element = document.getElementById(`rule-${key}`);
        if (!element) return;
        
        const icon = element.querySelector('.rule-icon');
        const passed = rules[key];
        
        if (passed) {
            element.classList.add('rule-pass');
            element.classList.remove('rule-fail');
            icon.textContent = '✅';
        } else {
            element.classList.add('rule-fail');
            element.classList.remove('rule-pass');
            icon.textContent = '❌';
        }
    });
}

function updateStrengthMeter(rules) {
    strengthMeter.classList.remove('hidden');
    const passedRules = Object.values(rules).filter(v => v).length;
    const totalRules = Object.keys(rules).length;
    const percentage = (passedRules / totalRules) * 100;

    strengthBar.style.width = percentage + '%';

    if (percentage < 50) {
        strengthBar.className = 'h-full transition-all duration-500 rounded-full strength-weak';
        strengthLabel.textContent = 'อ่อนแอ 😰';
        strengthLabel.className = 'text-sm font-semibold text-red-600';
    } else if (percentage < 100) {
        strengthBar.className = 'h-full transition-all duration-500 rounded-full strength-medium';
        strengthLabel.textContent = 'ปานกลาง 😐';
        strengthLabel.className = 'text-sm font-semibold text-yellow-600';
    } else {
        strengthBar.className = 'h-full transition-all duration-500 rounded-full strength-strong';
        strengthLabel.textContent = 'แข็งแกร่ง! 💪';
        strengthLabel.className = 'text-sm font-semibold text-green-600';
    }
}

function updateResultSummary(rules) {
    resultSummary.classList.remove('hidden');
    const allPassed = Object.values(rules).every(v => v);
    const failedCount = Object.values(rules).filter(v => !v).length;

    if (allPassed) {
        resultSummary.className = 'mt-6 p-4 rounded-lg bg-green-100 border-2 border-green-400';
        resultIcon.textContent = '🎉';
        resultText.textContent = 'รหัสผ่านของคุณแข็งแกร่งมาก!';
        resultText.className = 'font-semibold text-lg text-green-700';
        resultDetail.textContent = 'ผ่านทุกเงื่อนไข พร้อมใช้งาน';
        resultDetail.className = 'text-sm text-green-600';
    } else {
        resultSummary.className = 'mt-6 p-4 rounded-lg bg-red-100 border-2 border-red-400';
        resultIcon.textContent = '⚠️';
        resultText.textContent = 'รหัสผ่านยังไม่ปลอดภัย';
        resultText.className = 'font-semibold text-lg text-red-700';
        resultDetail.textContent = `ไม่ผ่านเงื่อนไข ${failedCount} ข้อ กรุณาปรับปรุง`;
        resultDetail.className = 'text-sm text-red-600';
    }
}

function resetRules() {
    document.querySelectorAll('.rule-item').forEach(element => {
        element.classList.remove('rule-pass', 'rule-fail');
        const icon = element.querySelector('.rule-icon');
        if (icon) icon.textContent = '⚪';
    });
}

// ============================================================================
// VALIDATION HELPER FUNCTIONS
// ============================================================================

function containsDictionaryWord(password) {
    const lowerPassword = password.toLowerCase();
    return DICTIONARY_WORDS.some(word => lowerPassword.includes(word));
}

function isCommonPassword(password) {
    const lowerPassword = password.toLowerCase();
    return COMMON_PASSWORDS.some(common => 
        lowerPassword === common || 
        lowerPassword.includes(common) ||
        levenshteinDistance(lowerPassword, common) <= 2
    );
}

function isSimilar(str1, str2) {
    if (!str1 || !str2) return false;
    const lower1 = str1.toLowerCase();
    const lower2 = str2.toLowerCase();
    
    // Extract email username
    if (str2.includes('@')) {
        str2 = str2.split('@')[0];
    }
    
    // Check if one contains the other
    if (lower1.includes(lower2.toLowerCase()) || lower2.toLowerCase().includes(lower1)) {
        return true;
    }
    
    // Check Levenshtein distance
    return levenshteinDistance(lower1, lower2.toLowerCase()) <= 3;
}

function isPredictable(password) {
    const lower = password.toLowerCase();
    
    // Sequential numbers
    if (/012|123|234|345|456|567|678|789|890/.test(lower)) return true;
    
    // Sequential letters
    if (/abc|bcd|cde|def|efg|fgh|ghi|hij|ijk|jkl|klm|lmn|mno|nop|opq|pqr|qrs|rst|stu|tuv|uvw|vwx|wxy|xyz/.test(lower)) return true;
    
    // Keyboard patterns
    if (/qwerty|asdfgh|zxcvbn|qazwsx|!@#\$%\^/.test(lower)) return true;
    
    // Repeated characters
    if (/(.)\1{3,}/.test(password)) return true;
    
    // Simple patterns
    if (/^[a-z]+\d+$/.test(lower) && password.length < 14) return true;
    if (/^\d+[a-z]+$/.test(lower) && password.length < 14) return true;
    
    return false;
}

// ============================================================================
// ALGORITHM: LEVENSHTEIN DISTANCE
// ============================================================================

function levenshteinDistance(str1, str2) {
    const matrix = [];
    
    for (let i = 0; i <= str2.length; i++) {
        matrix[i] = [i];
    }
    
    for (let j = 0; j <= str1.length; j++) {
        matrix[0][j] = j;
    }
    
    for (let i = 1; i <= str2.length; i++) {
        for (let j = 1; j <= str1.length; j++) {
            if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
                matrix[i][j] = matrix[i - 1][j - 1];
            } else {
                matrix[i][j] = Math.min(
                    matrix[i - 1][j - 1] + 1,
                    matrix[i][j - 1] + 1,
                    matrix[i - 1][j] + 1
                );
            }
        }
    }
    
    return matrix[str2.length][str1.length];
}

// ============================================================================
// PASSWORD GENERATION
// ============================================================================

function generateStrongPassword(length) {
    const lowercase = 'abcdefghijklmnopqrstuvwxyz';
    const uppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const numbers = '0123456789';
    const special = '!@#$%^&*()_+-=[]{}|;:,.<>?';
    
    // Ensure at least one of each type
    let password = '';
    password += lowercase[Math.floor(Math.random() * lowercase.length)];
    password += uppercase[Math.floor(Math.random() * uppercase.length)];
    password += numbers[Math.floor(Math.random() * numbers.length)];
    password += special[Math.floor(Math.random() * special.length)];
    
    // Fill the rest randomly
    const allChars = lowercase + uppercase + numbers + special;
    for (let i = password.length; i < length; i++) {
        password += allChars[Math.floor(Math.random() * allChars.length)];
    }
    
    // Shuffle the password
    password = password.split('').sort(() => Math.random() - 0.5).join('');
    
    // Verify it passes all rules, regenerate if not
    if (isPredictable(password) || containsDictionaryWord(password) || isCommonPassword(password)) {
        return generateStrongPassword(length);
    }
    
    return password;
}

// ============================================================================
// UI HELPER FUNCTIONS
// ============================================================================

function showToast(message) {
    const toast = document.createElement('div');
    toast.className = 'fixed bottom-4 right-4 bg-gray-800 text-white px-6 py-3 rounded-lg shadow-lg z-50 fade-in';
    toast.textContent = message;
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.style.opacity = '0';
        setTimeout(() => toast.remove(), 300);
    }, 2000);
}

function flashCopyButton(button) {
    button.classList.add('copy-success');
    setTimeout(() => {
        button.classList.remove('copy-success');
    }, 1000);
}

// ============================================================================
// EXPORTS (for testing purposes)
// ============================================================================

if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        containsDictionaryWord,
        isCommonPassword,
        isSimilar,
        isPredictable,
        levenshteinDistance,
        generateStrongPassword
    };
}