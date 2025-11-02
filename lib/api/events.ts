const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3002";

export interface ApiEvent {
  id: string;
  title: string;
  description?: string;
  event_type: string;
  start_time: string;
  end_time: string;
  max_capacity: number;
  min_capacity: number;
  current_registrations: number;
  skill_levels?: string[];
  member_only: boolean;
  price_member: number;
  price_guest: number;
  equipment_provided: boolean;
  special_instructions?: string;
  is_cancelled: boolean;
  cancellation_reason?: string;
  courts: Array<{
    court_id: string;
    court_number: number;
    court_name: string;
    is_primary: boolean;
  }>;
  dupr_bracket_id?: string;
  dupr_range?: {
    label: string;
    min_rating: number;
    max_rating?: number;
    open_ended: boolean;
    min_inclusive: boolean;
    max_inclusive: boolean;
  };
}

export interface CreateEventData {
  title: string;
  eventType: string;
  description?: string;
  templateId?: string;
  startTime: string;
  endTime: string;
  courtIds: string[];
  maxCapacity?: number;
  minCapacity?: number;
  skillLevels?: string[];
  priceMember?: number;
  priceGuest?: number;
  memberOnly?: boolean;
  equipmentProvided?: boolean;
  specialInstructions?: string;
  duprBracketId?: string;
  duprRange?: {
    label: string;
    minRating: number;
    maxRating?: number;
    openEnded?: boolean;
    minInclusive?: boolean;
    maxInclusive?: boolean;
  };
  checkInTime?: string;
}

export async function fetchEvents(startDate?: Date, endDate?: Date) {
  try {
    const params = new URLSearchParams();

    if (startDate) {
      params.append("start", startDate.toISOString());
    }
    if (endDate) {
      params.append("end", endDate.toISOString());
    }

    const response = await fetch(`${API_URL}/api/events?${params}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      const error = await response.json();

      throw new Error(error.error || "Failed to fetch events");
    }

    const data = await response.json();

    return { success: true, data: data.events || [] };
  } catch (error) {
    console.error("Error fetching events:", error);

    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to fetch events",
      data: [],
    };
  }
}

export async function fetchEventById(eventId: string) {
  try {
    const response = await fetch(`${API_URL}/api/events/${eventId}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      const error = await response.json();

      throw new Error(error.error || "Failed to fetch event");
    }

    const data = await response.json();

    return { success: true, data: data.event };
  } catch (error) {
    console.error("Error fetching event:", error);

    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to fetch event",
      data: null,
    };
  }
}

export async function createEvent(eventData: CreateEventData) {
  try {
    const response = await fetch(`${API_URL}/api/events`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(eventData),
    });

    if (!response.ok) {
      const error = await response.json();

      throw new Error(error.error || "Failed to create event");
    }

    const data = await response.json();

    return { success: true, data: data.event };
  } catch (error) {
    console.error("Error creating event:", error);

    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to create event",
      data: null,
    };
  }
}

export async function registerForEvent(
  eventId: string,
  registrationData: {
    playerName?: string;
    playerEmail: string;
    playerPhone?: string;
    skillLevel?: string;
    duprRating?: number;
    notes?: string;
  },
) {
  try {
    const response = await fetch(`${API_URL}/api/events/${eventId}/register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(registrationData),
    });

    if (!response.ok) {
      const error = await response.json();

      throw new Error(error.error || "Failed to register for event");
    }

    const data = await response.json();

    return { success: true, data: data.registration };
  } catch (error) {
    console.error("Error registering for event:", error);

    return {
      success: false,
      error:
        error instanceof Error ? error.message : "Failed to register for event",
      data: null,
    };
  }
}

export async function fetchEventTypes() {
  try {
    const response = await fetch(`${API_URL}/api/events/meta/types`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      const error = await response.json();

      throw new Error(error.error || "Failed to fetch event types");
    }

    const data = await response.json();

    return { success: true, data: data.eventTypes || [] };
  } catch (error) {
    console.error("Error fetching event types:", error);

    return {
      success: false,
      error:
        error instanceof Error ? error.message : "Failed to fetch event types",
      data: [],
    };
  }
}

export async function fetchDuprBrackets() {
  try {
    const response = await fetch(`${API_URL}/api/events/meta/dupr-brackets`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      const error = await response.json();

      throw new Error(error.error || "Failed to fetch DUPR brackets");
    }

    const data = await response.json();

    return { success: true, data: data.brackets || [] };
  } catch (error) {
    console.error("Error fetching DUPR brackets:", error);

    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : "Failed to fetch DUPR brackets",
      data: [],
    };
  }
}
