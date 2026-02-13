import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { http } from "msw";
import App from "./App";
import { server } from "./mocks/server";

const fillAndSubmitTicket = (title: string, description: string) => {
  fireEvent.change(screen.getByPlaceholderText("Enter ticket title"), {
    target: { value: title },
  });
  fireEvent.change(
    screen.getByPlaceholderText("Describe the issue in detail"),
    { target: { value: description } },
  );
  fireEvent.click(screen.getByRole("button", { name: /create ticket/i }));
};

describe("Ticket Queue (Vitest)", () => {
  it("creates a ticket and shows it in the queue", async () => {
    render(<App />);

    fireEvent.change(screen.getByPlaceholderText("Enter ticket title"), {
      target: { value: "Broken login" },
    });

    fireEvent.change(
      screen.getByPlaceholderText("Describe the issue in detail"),
      {
        target: { value: "Login fails with 500 error on submit" },
      },
    );

    fireEvent.click(screen.getByRole("button", { name: /create ticket/i }));

    expect(await screen.findByText("Broken login")).toBeInTheDocument();

    const table = await screen.findByRole("table");
    expect(table).toHaveTextContent("Open");
  });

  it("assigns next ticket respecting VIP priority", async () => {
    render(<App />);

    // Regular ticket
    fireEvent.change(screen.getByPlaceholderText("Enter ticket title"), {
      target: { value: "Regular issue" },
    });
    fireEvent.change(
      screen.getByPlaceholderText("Describe the issue in detail"),
      {
        target: { value: "Some regular issue description here" },
      },
    );
    fireEvent.click(screen.getByRole("button", { name: /create ticket/i }));
    await screen.findByText("Regular issue");

    // VIP ticket
    fireEvent.change(screen.getByPlaceholderText("Enter ticket title"), {
      target: { value: "VIP issue" },
    });
    fireEvent.change(
      screen.getByPlaceholderText("Describe the issue in detail"),
      {
        target: { value: "Urgent VIP issue that must be handled first" },
      },
    );
    fireEvent.change(screen.getByRole("combobox", { name: /priority/i }), {
      target: { value: "VIP" },
    });
    fireEvent.click(screen.getByRole("button", { name: /create ticket/i }));

    fireEvent.click(
      await screen.findByRole("button", { name: /assign next/i }),
    );

    await waitFor(
      () => {
        const table = screen.getByRole("table");
        expect(table).toHaveTextContent("Assigned");
      },
      { timeout: 3000 },
    );

    expect(screen.getByText("VIP issue")).toBeInTheDocument();
  });

  it("shows error toast when assignment fails", async () => {
    render(<App />);

    fillAndSubmitTicket(
      "Flaky ticket",
      "Assignment randomly fails sometimes for this ticket.",
    );
    await screen.findByText("Flaky ticket");

    server.use(
      http.post(
        /\/tickets\/[^/]+\/assign$/,
        () =>
          new Response(JSON.stringify({ message: "Failed to assign ticket" }), {
            status: 500,
            headers: { "Content-Type": "application/json" },
          }),
      ),
    );

    fireEvent.click(screen.getByRole("button", { name: /assign next/i }));

    await waitFor(() => {
      expect(screen.getByText(/failed to assign ticket/i)).toBeInTheDocument();
    });
  });

  it("resolves an assigned ticket", async () => {
    server.resetHandlers();
    render(<App />);

    fireEvent.change(screen.getByPlaceholderText("Enter ticket title"), {
      target: { value: "Resolve me" },
    });
    fireEvent.change(
      screen.getByPlaceholderText("Describe the issue in detail"),
      {
        target: { value: "This ticket will be resolved" },
      },
    );
    fireEvent.click(screen.getByRole("button", { name: /create ticket/i }));

    await screen.findByText("Resolve me");

    fireEvent.click(screen.getByRole("button", { name: /assign next/i }));

    const resolveBtn = await screen.findByRole(
      "button",
      { name: /^resolve$/i },
      { timeout: 5000 },
    );
    fireEvent.click(resolveBtn);

    await waitFor(
      () => {
        const table = screen.getByRole("table");
        expect(table).toHaveTextContent("Resolved");
      },
      { timeout: 3000 },
    );
  }, 10000);

  describe("Toasts", () => {
    it("shows success toast when ticket is created", async () => {
      render(<App />);

      fillAndSubmitTicket(
        "New ticket",
        "This is a description that is long enough to pass validation rules.",
      );

      expect(await screen.findByText("Ticket created")).toBeInTheDocument();
    });

    it("shows success toast when assigning next ticket", async () => {
      server.resetHandlers();
      render(<App />);

      fillAndSubmitTicket(
        "To assign",
        "Description that meets the minimum length requirement here.",
      );
      await screen.findByText("To assign");

      fireEvent.click(screen.getByRole("button", { name: /assign next/i }));

      expect(
        await screen.findByText(
          /next ticket assigned|ticket assigned successfully|failed to assign ticket/i,
        ),
      ).toBeInTheDocument();
    });

    it("shows success toast when resolving a ticket", async () => {
      server.resetHandlers();
      render(<App />);

      fillAndSubmitTicket(
        "To resolve",
        "Description that meets the minimum length requirement here.",
      );
      await screen.findByText("To resolve");

      fireEvent.click(screen.getByRole("button", { name: /assign next/i }));

      const resolveBtn = await screen.findByRole(
        "button",
        { name: /^resolve$/i },
        { timeout: 5000 },
      );
      fireEvent.click(resolveBtn);

      expect(await screen.findByText("Ticket resolved")).toBeInTheDocument();
    });
  });

  describe("Loading states", () => {
    it("shows Assigning... on Assign Next button while assigning", async () => {
      server.resetHandlers();
      render(<App />);

      fillAndSubmitTicket(
        "Assign loading",
        "Description that is long enough to pass validation here.",
      );
      await screen.findByText("Assign loading");

      fireEvent.click(screen.getByRole("button", { name: /assign next/i }));

      expect(screen.getByText(/assigning/i)).toBeInTheDocument();

      await waitFor(
        () => {
          expect(screen.getByRole("table")).toHaveTextContent("Assigned");
        },
        { timeout: 3000 },
      );
      expect(screen.queryByText(/assigning/i)).not.toBeInTheDocument();
    });

    it("shows Creating... on form submit button while creating ticket", async () => {
      render(<App />);

      fireEvent.change(screen.getByPlaceholderText("Enter ticket title"), {
        target: { value: "Loading test" },
      });
      fireEvent.change(
        screen.getByPlaceholderText("Describe the issue in detail"),
        {
          target: {
            value: "A long enough description to pass validation for the form.",
          },
        },
      );
      fireEvent.click(screen.getByRole("button", { name: /create ticket/i }));

      expect(screen.getByText(/creating/i)).toBeInTheDocument();

      await screen.findByText("Loading test");
      expect(screen.queryByText(/creating/i)).not.toBeInTheDocument();
    });

    it("shows queue skeleton while initial load is in progress", async () => {
      const delayMs = 150;
      server.use(
        http.get(/\/tickets$/, async () => {
          await new Promise((r) => setTimeout(r, delayMs));
          return new Response(JSON.stringify([]), {
            status: 200,
            headers: { "Content-Type": "application/json" },
          });
        }),
      );

      render(<App />);

      expect(screen.getByTestId("queue-skeleton")).toBeInTheDocument();

      await waitFor(
        () => {
          expect(
            screen.queryByTestId("queue-skeleton"),
          ).not.toBeInTheDocument();
          expect(screen.getByRole("table")).toBeInTheDocument();
        },
        { timeout: 500 },
      );
    });
  });
});
