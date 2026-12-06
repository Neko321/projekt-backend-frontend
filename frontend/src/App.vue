<script>
import Auth from "./components/Auth.vue";
import LessonList from "./components/LessonList.vue";
import MySchedule from "./components/MySchedule.vue";
import AdminDashboard from "./components/AdminDashboard.vue";

export default {
  name: "App",
  components: { Auth, LessonList, MySchedule, AdminDashboard },
  data() {
    return {
      sessionKey: localStorage.getItem("token") || "",
      activeVisitor: JSON.parse(localStorage.getItem("user") || "null"),
      currentView: "lessons",
      classCatalog: [],
      myBookings: [],
      noticeText: "",
      noticeStyle: "success",
      isBusy: false
    };
  },
  computed: {
    hasAdminRights() {
      return this.activeVisitor && this.activeVisitor.role === "admin";
    }
  },
  mounted() {
    if (this.sessionKey) this.refreshDashboard();
  },
  methods: {
    async sendApiCall(url, requestConfig = {}) {
      const serverResponse = await fetch(url, {
        ...requestConfig,
        headers: {
          "Content-Type": "application/json",
          ...(this.sessionKey ? { Authorization: `Bearer ${this.sessionKey}` } : {}),
          ...(requestConfig.headers || {})
        }
      });

      const serverData = await serverResponse.json();

      if (!serverResponse.ok) {
        throw new Error(serverData.message || "Hiba történt a kérés közben.");
      }

      return serverData;
    },
    displayNotice(noticeText, type = "success") {
      this.noticeText = noticeText;
      this.noticeStyle = type;
    },
    async acceptLogin(serverData) {
      this.sessionKey = serverData.token;
      this.activeVisitor = serverData.user;
      localStorage.setItem("token", serverData.token);
      localStorage.setItem("user", JSON.stringify(serverData.user));
      this.displayNotice(serverData.message);
      await this.refreshDashboard();
    },
    async refreshDashboard() {
      this.isBusy = true;
      try {
        const classData = await this.sendApiCall("/api/lessons");
        this.classCatalog = classData.lessons;

        if (!this.hasAdminRights) {
          const bookingData = await this.sendApiCall("/api/registrations/my");
          this.myBookings = bookingData.registrations;
        } else {
          this.myBookings = [];
        }
      } catch (requestError) {
        this.displayNotice(requestError.message, "error");
        if (requestError.message.includes("be kell jelentkezned") || requestError.message.includes("lejárt")) {
          this.signOut();
        }
      } finally {
        this.isBusy = false;
      }
    },
    async bookClass(classKey) {
      try {
        const serverData = await this.sendApiCall(`/api/registrations/${classKey}`, { method: "POST" });
        this.displayNotice(serverData.message);
        await this.refreshDashboard();
      } catch (requestError) {
        this.displayNotice(requestError.message, "error");
      }
    },
    async withdrawBooking(bookingKey) {
      if (!confirm("Biztosan vissza szeretnéd mondani ezt a jelentkezést?")) return;
      try {
        const serverData = await this.sendApiCall(`/api/registrations/${bookingKey}`, { method: "DELETE" });
        this.displayNotice(serverData.message);
        await this.refreshDashboard();
      } catch (requestError) {
        this.displayNotice(requestError.message, "error");
      }
    },
    async publishClass(lessonData) {
      try {
        const serverData = await this.sendApiCall("/api/lessons", {
          method: "POST",
          body: JSON.stringify(lessonData)
        });
        this.displayNotice(serverData.message);
        this.currentView = "lessons";
        await this.refreshDashboard();
      } catch (requestError) {
        this.displayNotice(requestError.message, "error");
      }
    },
    async removeClass(classKey) {
      if (!confirm("Biztosan törlöd ezt az órát? A hozzá tartozó jelentkezések is törlődnek.")) return;
      try {
        const serverData = await this.sendApiCall(`/api/lessons/${classKey}`, { method: "DELETE" });
        this.displayNotice(serverData.message);
        await this.refreshDashboard();
      } catch (requestError) {
        this.displayNotice(requestError.message, "error");
      }
    },
    hasBookedClass(classKey) {
      return this.myBookings.some((registration) => registration.lessonId === classKey);
    },
    signOut() {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      this.sessionKey = "";
      this.activeVisitor = null;
      this.classCatalog = [];
      this.myBookings = [];
      this.currentView = "lessons";
      this.displayNotice("Sikeresen kijelentkeztél.");
    }
  }
};
</script>

<template>
  <div class="app-shell">
    <header class="topbar">
      <div class="topbar-inner">
        <a class="brand" href="/" aria-label="NyíltÓra – főoldal">
          <span class="brand-icon" aria-hidden="true">NÓ</span>
          <span>
            <span class="brand-name">nyílt<span>óra</span></span>
            <span class="brand-caption">Iskolai nyílt nap</span>
          </span>
        </a>
        <div v-if="activeVisitor" class="profile-area">
          <div class="profile-avatar" aria-hidden="true">{{ activeVisitor.name?.slice(0, 1)?.toUpperCase() }}</div>
          <div class="profile-copy">
            <p class="profile-name">{{ activeVisitor.name }}</p>
            <p class="profile-role">{{ hasAdminRights ? "Adminisztrátor" : "Látogató" }}</p>
          </div>
          <button type="button" class="button button-quiet" @click="signOut">Kilépés</button>
        </div>
      </div>
    </header>

    <main class="page-container">
      <div v-if="noticeText" class="notice" :class="{ 'notice-error': noticeStyle === 'error' }" role="status">
        <span>{{ noticeText }}</span>
        <button type="button" class="notice-close" @click="noticeText = ''" aria-label="Üzenet bezárása">×</button>
      </div>

      <Auth v-if="!activeVisitor" @authenticated="acceptLogin" @notify="displayNotice" />

      <template v-else>
        <section class="welcome-card">
          <div class="welcome-copy">
            <div class="eyebrow">Nyílt nap · 2026</div>
            <h1 class="welcome-title">Ismerd meg leendő iskoládat!</h1>
            <p class="welcome-description">Böngéssz a meghirdetett tanórák között, és foglald le a helyed néhány kattintással.</p>
          </div>
          <div class="welcome-stamp" aria-hidden="true">N<span>ó</span></div>
        </section>

        <nav class="view-nav" aria-label="Fő navigáció">
          <button type="button" class="view-tab" :class="{ 'view-tab-active': currentView === 'lessons' }" @click="currentView = 'lessons'">
            Meghirdetett órák
          </button>
          <button v-if="!hasAdminRights" type="button" class="view-tab" :class="{ 'view-tab-active': currentView === 'schedule' }" @click="currentView = 'schedule'">
            Saját menetrendem
          </button>
          <button v-if="hasAdminRights" type="button" class="view-tab" :class="{ 'view-tab-active': currentView === 'admin' }" @click="currentView = 'admin'">
            Órák kezelése
          </button>
        </nav>

        <LessonList v-if="currentView === 'lessons'" :available-classes="classCatalog" :admin-access="hasAdminRights"
          :already-booked="hasBookedClass" @register="bookClass" @delete="removeClass" />

        <MySchedule v-if="currentView === 'schedule' && !hasAdminRights" :saved-bookings="myBookings"
          @cancel="withdrawBooking" />

        <AdminDashboard v-if="currentView === 'admin' && hasAdminRights" :available-classes="classCatalog"
          @create="publishClass" @delete="removeClass" />

        <div v-if="isBusy" class="loading-state" role="status">
          <span class="loading-spinner" aria-hidden="true"></span>
          Adatok betöltése...
        </div>
      </template>
    </main>

    <footer class="site-footer">
      <div class="footer-inner">NyíltÓra · Nyílt Nap Óralátogatás Regisztrációs Rendszer</div>
    </footer>
  </div>
</template>
