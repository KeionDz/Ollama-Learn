"use client";
import {
  LessonHeader,
  LessonComplete,
  LessonNav,
  Summary,
  Callout,
  CodeBlock,
  Quiz,
  Exercise,
} from "@/components/content";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { Section } from "@/components/content/Prose";

export default function Page() {
  return (
    <article>
      <Breadcrumbs items={[{ label: "Course", href: "/course/intro" }, { label: "Chapter 8" }]} />
      <LessonHeader slug="chapter-8" />

      <Section title="How Flutter talks to your API">
        <p>
          Flutter is Google&apos;s cross-platform UI toolkit — one Dart codebase for Android and iOS.
          Talking to your Node API is just HTTP: a <code>POST</code> for simple replies, or a
          streamed response for the live typing effect. We&apos;ll build both, plus a polished chat
          UI with markdown, loading states, and error handling.
        </p>
        <Callout type="info" title="Packages you'll need">
          <p>
            Add to <code>pubspec.yaml</code>: <code>http</code> (requests),{" "}
            <code>flutter_markdown</code> (render model output), and optionally{" "}
            <code>google_fonts</code>. Then <code>flutter pub get</code>.
          </p>
        </Callout>
      </Section>

      <Section title="A simple (non-streaming) request">
        <CodeBlock
          lang="dart"
          filename="lib/services/chat_service.dart"
          code={`import 'dart:convert';
import 'package:http/http.dart' as http;

class ChatService {
  final String baseUrl = "http://192.168.1.50:3000"; // your API's LAN IP
  final String apiKey = "super-secret-change-me";

  Future<String> sendMessage(String message) async {
    final res = await http.post(
      Uri.parse("\$baseUrl/api/chat"),
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
      },
      body: jsonEncode({"message": message}),
    );

    if (res.statusCode != 200) {
      throw Exception("API error: \${res.statusCode}");
    }
    return jsonDecode(res.body)["reply"] as String;
  }
}`}
        />
        <Callout type="warning" title="Android + local HTTP">
          <p>
            Android blocks plain <code>http://</code> by default. For LAN testing, add{" "}
            <code>android:usesCleartextTraffic=&quot;true&quot;</code> to your{" "}
            <code>AndroidManifest.xml</code>, or (better) put the API behind HTTPS as in Chapter 11.
          </p>
        </Callout>
      </Section>

      <Section title="Streaming for the typing animation">
        <p>
          To stream, read the response body as a byte stream and emit tokens as they arrive. Exposing
          it as a Dart <code>Stream&lt;String&gt;</code> lets the UI rebuild on each token.
        </p>
        <CodeBlock
          lang="dart"
          filename="streaming method"
          code={`Stream<String> streamMessage(List<Map<String, String>> messages) async* {
  final request = http.Request("POST", Uri.parse("\$baseUrl/api/chat/stream"));
  request.headers.addAll({
    "Content-Type": "application/json",
    "x-api-key": apiKey,
  });
  request.body = jsonEncode({"messages": messages});

  final response = await request.send();

  await for (final chunk in response.stream.transform(utf8.decoder)) {
    for (final line in chunk.split("\\n")) {
      if (line.startsWith("data: ")) {
        final data = line.substring(6);
        if (data == "[DONE]") return;
        final token = jsonDecode(data)["token"] as String?;
        if (token != null) yield token;
      }
    }
  }
}`}
        />
      </Section>

      <Section title="The chat UI">
        <p>
          A chat screen needs: a scrollable message list, a text input, a send button, a
          &quot;typing…&quot; indicator, and markdown rendering for the AI&apos;s replies. Here&apos;s
          the state-management core with streaming wired in.
        </p>
        <CodeBlock
          lang="dart"
          filename="lib/screens/chat_screen.dart"
          code={`class _ChatScreenState extends State<ChatScreen> {
  final _service = ChatService();
  final _controller = TextEditingController();
  final List<Message> _messages = [];
  bool _isTyping = false;

  Future<void> _send() async {
    final text = _controller.text.trim();
    if (text.isEmpty) return;

    setState(() {
      _messages.add(Message(role: "user", content: text));
      _messages.add(Message(role: "assistant", content: "")); // placeholder
      _isTyping = true;
      _controller.clear();
    });

    final history = _messages
        .where((m) => m.content.isNotEmpty)
        .map((m) => {"role": m.role, "content": m.content})
        .toList();

    try {
      final buffer = StringBuffer();
      await for (final token in _service.streamMessage(history)) {
        buffer.write(token);
        setState(() => _messages.last.content = buffer.toString());
      }
    } catch (e) {
      setState(() => _messages.last.content = "⚠️ Couldn't reach the assistant.");
    } finally {
      setState(() => _isTyping = false);
    }
  }
}`}
        />
        <CodeBlock
          lang="dart"
          filename="rendering a message bubble with markdown"
          code={`Widget _bubble(Message m) {
  final isUser = m.role == "user";
  return Align(
    alignment: isUser ? Alignment.centerRight : Alignment.centerLeft,
    child: Container(
      margin: const EdgeInsets.symmetric(vertical: 4, horizontal: 8),
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: isUser ? const Color(0xFF7C5CFF) : const Color(0xFF1A1A22),
        borderRadius: BorderRadius.circular(16),
      ),
      child: isUser
          ? Text(m.content, style: const TextStyle(color: Colors.white))
          : MarkdownBody(data: m.content), // renders **bold**, lists, code
    ),
  );
}`}
        />
      </Section>

      <Section title="Loading, error & empty states">
        <p>Good UX means never leaving the user staring at nothing. Handle three states explicitly:</p>
        <ul>
          <li>
            <strong>Loading / typing:</strong> show an animated three-dot indicator while{" "}
            <code>_isTyping</code> is true and the reply is still empty.
          </li>
          <li>
            <strong>Error:</strong> catch failures and show a friendly retry message in the bubble
            (as above) — never a raw stack trace.
          </li>
          <li>
            <strong>Empty:</strong> on first load, show suggested prompts (&quot;How much is the fare
            to Toril?&quot;) so users know what to ask.
          </li>
        </ul>
        <Callout type="tip" title="Conversation memory">
          <p>
            Because we resend the full <code>history</code> list each time, the assistant naturally
            &quot;remembers&quot; the conversation. Persist <code>_messages</code> to local storage
            (e.g. <code>shared_preferences</code>) if you want it to survive app restarts.
          </p>
        </Callout>
      </Section>

      <Exercise
        title="Wire up the typing indicator"
        solution={
          <>
            <p>
              Render a dots widget as the last item when typing and the final message is still empty:
            </p>
            <CodeBlock
              lang="dart"
              code={`if (_isTyping && _messages.last.content.isEmpty)
  const Padding(
    padding: EdgeInsets.all(12),
    child: TypingDots(), // 3 dots animating with an AnimationController
  ),`}
            />
            <p>
              Because streaming fills <code>_messages.last.content</code> token by token, the
              indicator naturally disappears the moment the first token arrives.
            </p>
          </>
        }
      >
        <p>
          Describe how you&apos;d show a &quot;typing…&quot; indicator only while waiting for the
          first token, and have it disappear automatically once streaming starts. Which state
          variable drives it?
        </p>
      </Exercise>

      <Quiz
        questions={[
          {
            question: "Why might a Flutter app fail to reach your local API on Android?",
            options: [
              "Flutter can't make HTTP requests",
              "Android blocks cleartext http:// by default",
              "Dart doesn't support JSON",
              "Ollama isn't installed on the phone",
            ],
            answer: 1,
            explanation:
              "Android blocks plain HTTP unless you allow cleartext traffic (for LAN testing) or use HTTPS.",
          },
          {
            question: "How does the chat feel 'live' as the model responds?",
            options: [
              "The app polls every second",
              "Tokens are streamed and appended to the last message as they arrive",
              "It shows a fixed 3-second spinner",
              "It downloads the whole model",
            ],
            answer: 1,
            explanation:
              "The service yields tokens as a Dart Stream; the UI appends each token to the current bubble, producing the typing effect.",
          },
          {
            question: "Why render the assistant's reply with a markdown widget?",
            options: [
              "To make it load faster",
              "Models often reply with markdown (bold, lists, code) that should render nicely",
              "It's required by Flutter",
              "To encrypt the message",
            ],
            answer: 1,
            explanation:
              "LLM output frequently contains markdown formatting; a markdown widget renders it as intended instead of showing raw asterisks.",
          },
        ]}
      />

      <Summary
        points={[
          "Flutter talks to your API over plain HTTP — a POST for simple replies, a byte stream for live typing.",
          "Expose streaming as a Dart Stream<String> so the UI rebuilds on each token.",
          "Render assistant replies with a markdown widget; keep user bubbles as plain styled text.",
          "Always handle loading, error, and empty states; show a typing indicator until the first token.",
          "Resending the full message history gives the assistant conversation memory for free.",
        ]}
      />

      <LessonComplete slug="chapter-8" />
      <LessonNav slug="chapter-8" />
    </article>
  );
}
