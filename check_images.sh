for url in $(grep -inR -o 'https://images.unsplash.com/[^"]*' src/ server.ts | cut -d: -f3- | sort | uniq); do
  status=$(curl -s -o /dev/null -w "%{http_code}" "$url")
  if [ "$status" != "200" ] && [ "$status" != "302" ]; then
    echo "$status $url"
  fi
done
