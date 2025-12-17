const API_URL = "http://localhost:5270/api";

export interface User {
  id: number;
  username: string;
  role: string;
}

export interface Ticket {
  id: number;
  title: string;
  description: string;
  dateCreated: string;
  creatorUserId: number;
  creatorUsername: string;
  statusId: number;
  statusName: string;
}

export interface TicketStatus {
  id: number;
  statusName: string;
}

export const authService = {
  async login(username: string, password: string): Promise<User> {
    const response = await fetch(`${API_URL}/Auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });

    if (!response.ok) {
      throw new Error("Login failed");
    }

    return response.json();
  },

  async register(username: string, password: string): Promise<User> {
    const response = await fetch(`${API_URL}/Auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(error || "Registration failed");
    }

    return response.json();
  },
};

export const ticketService = {
  async getTickets(): Promise<Ticket[]> {
    const response = await fetch(`${API_URL}/Tickets`);
    if (!response.ok) throw new Error("Failed to fetch tickets");
    return response.json();
  },

  async createTicket(
    userId: number,
    title: string,
    description: string
  ): Promise<Ticket> {
    const response = await fetch(`${API_URL}/Tickets?userId=${userId}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, description }),
    });

    if (!response.ok) throw new Error("Failed to create ticket");
    return response.json();
  },

  async updateTicketStatus(
    ticketId: number,
    userId: number,
    statusId: number
  ): Promise<void> {
    const response = await fetch(
      `${API_URL}/Tickets/${ticketId}/status?userId=${userId}`,
      {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ statusId }),
      }
    );

    if (!response.ok) throw new Error("Failed to update ticket status");
  },

  async deleteTicket(ticketId: number, userId: number): Promise<void> {
    const response = await fetch(
      `${API_URL}/Tickets/${ticketId}?userId=${userId}`,
      {
        method: "DELETE",
      }
    );

    if (!response.ok) throw new Error("Failed to delete ticket");
  },
};

export const ticketStatusService = {
  async getStatuses(): Promise<TicketStatus[]> {
    const response = await fetch(`${API_URL}/TicketStatus`);
    if (!response.ok) throw new Error("Failed to fetch statuses");
    return response.json();
  },
};
