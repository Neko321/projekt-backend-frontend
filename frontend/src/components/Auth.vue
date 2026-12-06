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
  <section class="auth-layout">
    <div class="auth-intro">
      <div class="auth-intro-label">Nyílt nap · Ismerd meg közelebbről</div>
      <div class="auth-intro-copy">
        <h1 class="auth-intro-title">Egy nap, ami közelebb hoz.</h1>
        <p class="auth-intro-text">Nézz be az órákra, találkozz a tanárokkal, és tapasztald meg, milyen nálunk tanulni.</p>
      </div>
      <p class="auth-intro-note">Válaszd ki a számodra érdekes órákat, és biztosítsd a helyed előre.</p>
    </div>

    <div class="auth-card">
      <div class="section-kicker">Nyílt nap regisztráció</div>
      <h2 class="auth-title">{{ authMode === "login" ? "Üdv újra!" : "Hozd létre a fiókod" }}</h2>
      <p class="auth-description">Lépj be, vagy regisztrálj látogatóként az órák lefoglalásához.</p>

      <form class="auth-form" @submit.prevent="sendCredentials">
        <div v-if="authMode === 'register'" class="form-field">
          <label class="form-label" for="auth-name">Teljes név</label>
          <input id="auth-name" v-model="loginDetails.name" class="form-input" autocomplete="name" required placeholder="Például Kiss Anna">
        </div>
        <div class="form-field">
          <label class="form-label" for="auth-email">E-mail cím</label>
          <input id="auth-email" v-model="loginDetails.email" type="email" class="form-input" autocomplete="email" required placeholder="nev@email.hu">
        </div>
        <div class="form-field">
          <label class="form-label" for="auth-password">Jelszó</label>
          <input id="auth-password" v-model="loginDetails.password" type="password" minlength="6" class="form-input"
            :autocomplete="authMode === 'login' ? 'current-password' : 'new-password'" required placeholder="Legalább 6 karakter">
        </div>
        <button class="button button-primary auth-submit" :disabled="isSubmitting">
          {{ isSubmitting ? "Kérlek várj..." : (authMode === "login" ? "Bejelentkezés" : "Regisztráció") }}
        </button>
      </form>

      <p class="auth-switch">
        {{ authMode === "login" ? "Még nincs fiókod?" : "Már van fiókod?" }}
        <button type="button" class="text-button" @click="authMode = authMode === 'login' ? 'register' : 'login'">
          {{ authMode === "login" ? "Regisztráció" : "Bejelentkezés" }}
        </button>
      </p>
    </div>
  </section>
</template>
