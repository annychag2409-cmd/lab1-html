import { defineStore } from "pinia";
import { cancelBooking, clearBookings, createBooking, replaceBooking } from "../api.js";
import { getPassengerId, readPassengerId } from "../data/passenger.js";
import { useCatalogStore } from "./catalog.js";

const storageKey = "po-puti.lab9.bookings";

export const useTripsStore = defineStore("collection", {
  state: () => ({
    passengerId: "",
    bookings: [],
    busy: false,
    message: "",
    retryBooking: null
  }),
  getters: {
    items: (state) => useCatalogStore().items
      .map((trip) => ({
        ...trip,
        bookedSeats: state.bookings
          .filter((booking) => booking.tripId === trip.id)
          .reduce((sum, booking) => sum + booking.seats, 0)
      }))
      .filter((trip) => trip.bookedSeats > 0),
    plannedTrips() {
      return this.items.length;
    },
    totalSeats() {
      return this.items.reduce((sum, trip) => sum + trip.bookedSeats, 0);
    },
    totalPrice() {
      return this.items.reduce((sum, trip) => sum + trip.bookedSeats * trip.pricePerSeat, 0);
    }
  },
  actions: {
    restore() {
      try {
        this.passengerId = readPassengerId() || "";
        if (!this.passengerId) return;
        const saved = JSON.parse(localStorage.getItem(storageKey) || "{}");
        const catalog = useCatalogStore();
        if (Array.isArray(saved?.trips)) {
          for (const trip of saved.trips) {
            if (trip?.id && trip.route && !catalog.trips.some((item) => item.id === trip.id)) {
              catalog.trips.push(trip);
            }
          }
        }
        const bookings = Array.isArray(saved) ? saved : saved?.bookings;
        if (!Array.isArray(bookings)) return;
        this.setBookings(bookings.filter((item) =>
          item?.passengerId === this.passengerId &&
          typeof item.id === "string" && typeof item.tripId === "string" &&
          Number.isInteger(item.seats) && item.seats > 0
        ));
      } catch {
        this.message = "Не удалось восстановить сохранённые поездки.";
      }
    },
    syncFromCatalog() {
      this.bookings = useCatalogStore().reservations
        .filter((booking) => booking.passengerId === this.passengerId);
    },
    setBookings(bookings) {
      this.bookings = bookings;
      useCatalogStore().replacePassengerBookings(this.passengerId, bookings);
    },
    async run(action, successMessage) {
      if (this.busy || useCatalogStore().isLoading) return false;
      this.busy = true;
      this.message = "";
      try {
        this.passengerId ||= getPassengerId();
        await action();
        this.message = successMessage;
        return true;
      } catch (error) {
        this.message = error instanceof TypeError ? "Сервер недоступен. Повторите попытку." : error.message;
        return false;
      } finally {
        this.busy = false;
      }
    },
    bookSeats(id, seats) {
      return this.run(async () => {
        if (this.retryBooking?.tripId !== id || this.retryBooking.seats !== seats) {
          this.retryBooking = { id: crypto.randomUUID(), tripId: id, passengerId: this.passengerId, seats };
        }
        const saved = await createBooking(this.retryBooking);
        this.setBookings([...this.bookings.filter((booking) => booking.id !== saved.id), saved]);
        this.retryBooking = null;
      }, "Бронирование подтверждено.");
    },
    cancelTrip(id) {
      return this.run(async () => {
        await cancelBooking(id, this.passengerId);
        this.setBookings(this.bookings.filter((booking) => booking.tripId !== id));
      }, "Бронирование отменено. Места снова доступны.");
    },
    changeSeats(id, seats) {
      return this.run(async () => {
        const saved = await replaceBooking(id, this.passengerId, { id: crypto.randomUUID(), seats });
        this.setBookings([...this.bookings.filter((booking) => booking.tripId !== id), saved]);
      }, "Количество мест изменено.");
    },
    clear() {
      return this.run(async () => {
        await clearBookings(this.passengerId);
        this.setBookings([]);
      }, "Все бронирования отменены.");
    }
  }
});

export const useCollectionStore = useTripsStore;

export const persistCollection = (store) => {
  store.$subscribe((mutation, state) => {
    if (!state.passengerId) return;
    try {
      const ids = new Set(state.bookings.map((booking) => booking.tripId));
      const trips = useCatalogStore().trips.filter((trip) => ids.has(trip.id));
      localStorage.setItem(storageKey, JSON.stringify({ bookings: state.bookings, trips }));
    } catch (error) {
      console.error("Не удалось сохранить коллекцию в браузере.", error);
    }
  }, { detached: true });
};
