<script>
export default {
  name: "Auth",
  emits: ["authenticated", "notify"],
  data() {
    return {
      authMode: "login",
      loginDetails: { name: "", email: "", password: "" },
      isSubmitting: false
    };
  },
  methods: {
    async sendCredentials() {
      this.isSubmitting = true;
      try {
        const authEndpoint = this.authMode === "login" ? "/api/auth/login" : "/api/auth/register";
        const authResponse = await fetch(authEndpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(this.loginDetails)
        });
        const authData = await authResponse.json();

        if (!authResponse.ok) throw new Error(authData.message || "Sikertelen művelet.");

        this.$emit("authenticated", authData);
      } catch (authError) {
        this.$emit("notify", authError.message, "error");
      } finally {
        this.isSubmitting = false;
      }
    }
  }
};
</script>

<template>
  <section class="mx-auto mt-8 max-w-md rounded-3xl border border-slate-100 bg-white p-6 shadow-xl shadow-slate-200/60 sm:p-8">
    <div class="text-xs font-black uppercase tracking-[.2em] text-indigo-600">Nyílt nap regisztráció</div>
    <h2 class="mt-2 text-3xl font-black text-slate-900">{{ authMode === "login" ? "Bejelentkezés" : "Fiók létrehozása" }}</h2>
    <p class="mt-2 text-sm leading-6 text-slate-500">Lépj be, vagy hozz létre egy látogatói fiókot az órák lefoglalásához.</p>

    <loginDetails @submit.prevent="sendCredentials" class="mt-6 space-y-4">
      <div v-if="authMode === 'register'">
        <label class="loginDetails-label">Teljes név</label>
        <input v-model="loginDetails.name" class="loginDetails-input" required placeholder="Például Kiss Anna">
      </div>
      <div>
        <label class="loginDetails-label">E-mail cím</label>
        <input v-model="loginDetails.email" type="email" class="loginDetails-input" required placeholder="nev@email.hu">
      </div>
      <div>
        <label class="loginDetails-label">Jelszó</label>
        <input v-model="loginDetails.password" type="password" minlength="6" class="loginDetails-input" required placeholder="Legalább 6 karakter">
      </div>
      <button class="btn-primary w-full" :disabled="isSubmitting">
        {{ isSubmitting ? "Kérlek várj..." : (authMode === "login" ? "Bejelentkezés" : "Regisztráció") }}
      </button>
    </loginDetails>

    <p class="mt-5 text-center text-sm text-slate-500">
      {{ authMode === "login" ? "Még nincs fiókod?" : "Már van fiókod?" }}
      <button class="font-extrabold text-indigo-700 hover:underline" @click="authMode = authMode === 'login' ? 'register' : 'login'">
        {{ authMode === "login" ? "Regisztráció" : "Bejelentkezés" }}
      </button>
    </p>
  </section>
</template>
