export type Meeting = {
  url: string;
  provider: string;
};

export interface MeetingProvider {
  createMeeting(input: {
    title: string;
    startAt: Date;
    endAt: Date;
    fallbackUrl?: string | null;
  }): Promise<Meeting>;
  cancelMeeting(meeting: Meeting): Promise<void>;
  getMeeting(meeting: Meeting): Promise<Meeting>;
}

class FallbackLinkProvider implements MeetingProvider {
  async createMeeting(input: {
    title: string;
    startAt: Date;
    endAt: Date;
    fallbackUrl?: string | null;
  }): Promise<Meeting> {
    const url = input.fallbackUrl?.trim();
    if (!url) {
      return {
        provider: "pending",
        url: "",
      };
    }
    return { provider: "external_link", url };
  }

  async cancelMeeting(): Promise<void> {
    return;
  }

  async getMeeting(meeting: Meeting): Promise<Meeting> {
    return meeting;
  }
}

export const meetingProvider: MeetingProvider = new FallbackLinkProvider();
