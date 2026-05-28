package com.fullstack.GyMoney.Controller;

import com.fullstack.GyMoney.Entity.Client;
import com.fullstack.GyMoney.repository.ClientRepository;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RequestMapping("/clients")
@RestController
@CrossOrigin("*")
public class ClientController {
    private final ClientRepository clientRepository;

    public ClientController(ClientRepository clientRepository){
        this.clientRepository = clientRepository;
    }

    @GetMapping
    public List<Client> getAllClients(){
        return clientRepository.findAll();
    }

    @GetMapping("/{id}")
    public Client getClientById(@PathVariable Long id){
        return clientRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Client Not Found"));
    }

    @PostMapping
    public Client createClient(@RequestBody Client client){
        return clientRepository.save(client);
    }

    @PutMapping("/{id}")
    public Client updateClient(@RequestBody Client updatedClient, @PathVariable Long id){
        return clientRepository.findById(id)
                .map(client -> {
                    client.setName(updatedClient.getName());
                    client.setEmail(updatedClient.getEmail());
                    client.setPhone(updatedClient.getPhone());
                    return clientRepository.save(client);
                }).orElseThrow(() -> new RuntimeException("Client Not Found"));
    }

    @DeleteMapping("/{id}")
    public String deleteClient(@PathVariable Long id){
        clientRepository.deleteById(id);
        return "Client Deleted";
    }
}
