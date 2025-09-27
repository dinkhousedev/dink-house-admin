const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3002";

export interface ApiCourt {
  id: string;
  court_number: number;
  name: string;
  surface_type: string;
  status: string;
  created_at: string;
  updated_at: string;
}

export async function fetchCourts() {
  try {
    const response = await fetch(`${API_URL}/api/courts`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      const error = await response.json();

      throw new Error(error.error || "Failed to fetch courts");
    }

    const data = await response.json();

    return { success: true, data: data.courts || [] };
  } catch (error) {
    console.error("Error fetching courts:", error);

    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to fetch courts",
      data: [],
    };
  }
}

export async function fetchCourtById(courtId: string) {
  try {
    const response = await fetch(`${API_URL}/api/courts/${courtId}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      const error = await response.json();

      throw new Error(error.error || "Failed to fetch court");
    }

    const data = await response.json();

    return { success: true, data: data };
  } catch (error) {
    console.error("Error fetching court:", error);

    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to fetch court",
      data: null,
    };
  }
}

export async function fetchCourtAvailability(courtId: string, date: Date) {
  try {
    const params = new URLSearchParams({
      date: date.toISOString().split("T")[0],
    });

    const response = await fetch(
      `${API_URL}/api/courts/${courtId}/availability?${params}`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      },
    );

    if (!response.ok) {
      const error = await response.json();

      throw new Error(error.error || "Failed to fetch court availability");
    }

    const data = await response.json();

    return { success: true, data: data };
  } catch (error) {
    console.error("Error fetching court availability:", error);

    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : "Failed to fetch court availability",
      data: null,
    };
  }
}
