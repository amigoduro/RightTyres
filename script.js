// ==========================================
// 1. LOGIN PAGE LOGIC (Role Switching & Multi-Step)
// ==========================================
function switchRole(role) {
    const root = document.documentElement;
    const btnUser = document.getElementById('btn-user');
    const btnAdmin = document.getElementById('btn-admin');
    const roleInput = document.getElementById('roleInput');

    if (!roleInput) return; // Safety check

    roleInput.value = role;

    if (role === 'admin') {
        root.style.setProperty('--theme-color', '#ef4444');
        root.style.setProperty('--theme-glow', 'rgba(239, 68, 68, 0.4)');
        btnAdmin.classList.add('active');
        btnUser.classList.remove('active');
    } else {
        root.style.setProperty('--theme-color', '#0ea5e9');
        root.style.setProperty('--theme-glow', 'rgba(14, 165, 233, 0.4)');
        btnUser.classList.add('active');
        btnAdmin.classList.remove('active');
    }
}

// Multi-Step Form Transitions
function showStep2() {
    const email = document.getElementById('emailInput').value;
    if(email === '') {
        alert("Please enter your email first.");
        return;
    }
    // Hide Step 1, Show Step 2
    document.getElementById('step-1').classList.add('hidden');
    document.getElementById('role-selector').classList.add('hidden'); // Hide tabs during verification
    document.getElementById('step-2').classList.remove('hidden');
    document.getElementById('form-subtitle').innerText = "We sent a code to " + email;
}

function showStep1() {
    // Go back if they made a typo in their email
    document.getElementById('step-2').classList.add('hidden');
    document.getElementById('step-1').classList.remove('hidden');
    document.getElementById('role-selector').classList.remove('hidden');
    document.getElementById('form-subtitle').innerText = "Platform Access";
}

function showStep3() {
    const otp = document.getElementById('otpInput').value;
    if(otp.length < 4) {
        alert("Please enter the full 4-digit code.");
        return;
    }
    // Hide Step 2, Show Step 3
    document.getElementById('step-2').classList.add('hidden');
    document.getElementById('step-3').classList.remove('hidden');
    document.getElementById('form-subtitle').innerText = "Code Verified. Finalize Profile.";
}
