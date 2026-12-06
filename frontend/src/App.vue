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
  <div class="min-h-screen">
    <header class="bg-[#172554] text-white shadow-lg">
      <div class="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-5">
        <div>
          <div class="text-[10px] font-black uppercase tracking-[.28em] text-indigo-300">Iskolai nyílt nap</div>
          <div class="mt-1 text-2xl font-black tracking-tight">Nyílt<span class="text-indigo-300">Óra</span></div>
        </div>
        <div v-if="activeVisitor" class="flex items-center gap-3">
          <div class="text-right">
            <div class="text-sm font-bold">{{ activeVisitor.name }}</div>
            <div class="text-xs text-indigo-200">{{ hasAdminRights ? "Adminisztrátor" : "Látogató" }}</div>
          </div>
          <button @click="signOut" class="rounded-xl border border-indigo-400/50 px-4 py-2 text-sm font-bold hover:bg-white/10">Kilépés</button>
        </div>
      </div>
    </header>

    <main class="mx-auto max-w-6xl px-5 py-8 sm:py-10">
      <div v-if="noticeText" class="mb-6 flex items-start justify-between gap-3 rounded-xl px-4 py-3 text-sm font-bold"
        :class="noticeStyle === 'error' ? 'bg-rose-50 text-rose-700 ring-1 ring-rose-200' : 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'">
        <span>{{ noticeText }}</span>
        <button @click="noticeText = ''" aria-label="Üzenet bezárása">×</button>
      </div>

      <Auth v-if="!activeVisitor" @authenticated="acceptLogin" @notify="displayNotice" />

      <template v-else>
        <section class="mb-8">
          <div class="text-xs font-black uppercase tracking-[.2em] text-indigo-600">Nyílt nap program</div>
          <h1 class="mt-2 text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">Ismerd meg leendő iskoládat!</h1>
          <p class="mt-2 max-w-2xl text-sm leading-6 text-slate-500">Böngéssz a meghirdetett tanórák között, és foglald le a helyed néhány kattintással.</p>
        </section>

        <nav class="mb-7 flex flex-wrap gap-2">
          <button @click="currentView = 'lessons'" class="rounded-xl border px-4 py-2.5 text-sm font-extrabold"
            :class="currentView === 'lessons' ? 'border-indigo-700 bg-indigo-700 text-white' : 'border-slate-200 bg-white text-slate-600'">
            Meghirdetett órák
          </button>
          <button v-if="!hasAdminRights" @click="currentView = 'schedule'" class="rounded-xl border px-4 py-2.5 text-sm font-extrabold"
            :class="currentView === 'schedule' ? 'border-indigo-700 bg-indigo-700 text-white' : 'border-slate-200 bg-white text-slate-600'">
            Saját menetrendem
          </button>
          <button v-if="hasAdminRights" @click="currentView = 'admin'" class="rounded-xl border px-4 py-2.5 text-sm font-extrabold"
            :class="currentView === 'admin' ? 'border-indigo-700 bg-indigo-700 text-white' : 'border-slate-200 bg-white text-slate-600'">
            Órák kezelése
          </button>
        </nav>

        <LessonList v-if="currentView === 'lessons'" :available-classes="classCatalog" :admin-access="hasAdminRights"
          :already-booked="hasBookedClass" @register="bookClass" @delete="removeClass" />

        <MySchedule v-if="currentView === 'schedule' && !hasAdminRights" :saved-bookings="myBookings"
          @cancel="withdrawBooking" />

        <AdminDashboard v-if="currentView === 'admin' && hasAdminRights" :available-classes="classCatalog"
          @create="publishClass" @delete="removeClass" />

        <div v-if="isBusy" class="mt-5 text-center text-sm text-slate-400">Adatok betöltése...</div>
      </template>
    </main>

    <footer class="mt-12 border-t border-slate-200 bg-white px-5 py-6 text-center text-xs text-slate-400">
      NyíltÓra · Nyílt Nap Óralátogatás Regisztrációs Rendszer
    </footer>
  </div>
</template>
