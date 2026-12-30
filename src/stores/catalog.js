import { defineStore } from "pinia";
import initialTrips from "../data/trips.json";
import routeImage from "../assets/ufa-kazan.png";
import { createTrip, getBookings, getTrips } from "../api.js";

export const useCatalogStore = defineStore("catalog", {
  state: () => ({
    trips: structuredClone(initialTrips),
    reservations: [],
    isLoading: true,
    error: ""
  }),
  getters: {
    items: (state) => state.trips.map((trip) => ({
      id: trip.id,
      fromCity: trip.route.from,
      toCity: trip.route.to,
      driverName: trip.driver,
      departureDate: trip.date,
      seatsAvailable: Math.max(0, trip.seats - state.reservations
        .filter((booking) => booking.tripId === trip.id)
        .reduce((sum, booking) => sum + booking.seats, 0)),
      pricePerSeat: trip.price,
      car: trip.car,
      acceptsLuggage: trip.acceptsLuggage,
      waypoints: trip.waypoints || [trip.route.from, trip.route.to],
      imageUrl: trip.id === "1" ? routeImage : ""
    })),
    getById() {
      return (id) => this.items.find((trip) => trip.id === String(id));
    }
  },
  actions: {
    async load() {
      this.isLoading = true;
      this.error = "";
      try {
        const [trips, reservations] = await Promise.all([getTrips(), getBookings()]);
        this.$patch({ trips, reservations });
        return true;
      } catch {
        this.error = "Сервер поездок недоступен.";
        return false;
      } finally {
        this.isLoading = false;
      }
    },
    replacePassengerBookings(passengerId, bookings) {
      this.reservations = [
        ...this.reservations.filter((booking) => booking.passengerId !== passengerId),
        ...bookings
      ];
    },
    async publish(trip) {
      const saved = await createTrip(trip);
      this.trips.push(saved);
      return saved;
    }
  }
});
