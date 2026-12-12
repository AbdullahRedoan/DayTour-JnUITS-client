/**
 * Schedule for the Day Tour with JnUITS on 18 December 2026.
 * `fallbackIcon` is resolved to a lucide-react icon in TimelineSection when
 * the corresponding avatar image has not been added yet.
 */
export const TOUR_TIMELINE = [
  {
    time: "05:30 AM",
    title: "Assemble at Jagannath University",
    avatar: "/images/timeline/jnu.jpg",
    fallbackIcon: "MapPin",
  },
  {
    time: "06:00 AM",
    title: "Departure for Mymensingh",
    avatar: "/images/timeline/bus.jpg",
    fallbackIcon: "Bus",
  },
  {
    time: "06:00–09:15 AM",
    title: "Journey and breakfast break",
    avatar: "/images/timeline/breakfast.jpg",
    fallbackIcon: "Coffee",
  },
  {
    time: "09:15–11:15 AM",
    title: "Visit JKKNIU",
    avatar: "/images/timeline/jkknio.jpg",
    fallbackIcon: "Landmark",
  },
  {
    time: "11:15–11:45 AM",
    title: "Travel to Shashi Lodge",
    avatar: "/images/timeline/travel.jpg",
    fallbackIcon: "Navigation",
  },
  {
    time: "11:45 AM–01:00 PM",
    title: "Visit Shashi Lodge",
    avatar: "/images/timeline/shashi-lodge.jpg",
    fallbackIcon: "Camera",
  },
  {
    time: "01:00–02:00 PM",
    title: "Jummah prayer and lunch",
    avatar: "/images/timeline/lunch.jpg",
    fallbackIcon: "Utensils",
  },
  {
    time: "02:00–02:30 PM",
    title: "Visit Shilpacharya Zainul Abedin Park & Art Museum",
    avatar: "/images/timeline/park.jpg",
    fallbackIcon: "Camera",
  },
  {
    time: "02:30–03:00 PM",
    title: "Travel to BAU",
    avatar: "/images/timeline/travel-bau.jpg",
    fallbackIcon: "Navigation",
  },
  {
    time: "03:00–04:30 PM",
    title: "Explore BAU campus and group photography",
    avatar: "/images/timeline/bau.jpg",
    fallbackIcon: "Users",
  },
  {
    time: "04:30 PM",
    title: "Departure for Dhaka",
    avatar: "/images/timeline/return.jpg",
    fallbackIcon: "Bus",
  },
  {
    time: "08:00–09:00 PM",
    title: "Expected arrival at Jagannath University",
    avatar: "/images/timeline/arrival.jpg",
    fallbackIcon: "Flag",
  },
];

export const TIMELINE_META = {
  heading: "Tour Timeline",
  subheading: "Revised schedule for 18 December 2026",
  finalDestination: "Final destination: BAU",
};
