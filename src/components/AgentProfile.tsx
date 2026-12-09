export type AgentProfileData = {
  display_name: string;
  brokerage: string | null;
  bio: string | null;
  is_demo: boolean;
};

export default function AgentProfile({
  agent,
}: {
  agent: AgentProfileData;
}) {
  return (
    <section
      aria-labelledby="agent-heading"
      className="mt-6 rounded-lg bg-white p-6 shadow"
    >
      <h2
        id="agent-heading"
        className="text-xl font-semibold"
      >
        Meet Your Listing Agent
      </h2>

      {agent.is_demo && (
        <p className="mt-3 text-sm font-medium text-gray-700">
          Demonstration agent profile
        </p>
      )}

      <div className="mt-5 flex items-center gap-4">
        <div
          aria-hidden="true"
          className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-blue-100 text-xl font-bold text-blue-900"
        >
          {agent.display_name.charAt(0).toUpperCase()}
        </div>

        <div>
          <h3 className="text-lg font-semibold">
            {agent.display_name}
          </h3>

          {agent.brokerage && (
            <p className="text-gray-600">
              {agent.brokerage}
            </p>
          )}
        </div>
      </div>

      {agent.bio && (
        <p className="mt-4 text-gray-700">
          {agent.bio}
        </p>
      )}
    </section>
  );
}
